// Vercel Serverless Function: /api/held-bills (Persistent Cloud Storage for Held Bills)
const cloud = require('../lib/cloud-storage');

async function parseBody(req) {
  if (req.body) {
    if (typeof req.body === 'string') {
      try { return JSON.parse(req.body); } catch (_) { return {}; }
    }
    return req.body;
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', chunk => { raw += chunk.toString(); });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (_) { resolve({}); }
    });
    req.on('error', () => resolve({}));
  });
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const db = await cloud.getFullDb();
    if (!Array.isArray(db.heldBills)) db.heldBills = [];

    // GET /api/held-bills
    if (req.method === 'GET') {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      return res.status(200).json(db.heldBills);
    }

    const body = await parseBody(req);

    // POST /api/held-bills (Add or update held bill)
    if (req.method === 'POST' || req.method === 'PUT') {
      if (Array.isArray(body)) {
        db.heldBills = body;
      } else if (body && typeof body === 'object') {
        const id = String(body.id || body.token || Date.now());
        const idx = db.heldBills.findIndex(h => String(h.id || h.token) === id);
        if (idx >= 0) {
          db.heldBills[idx] = body;
        } else {
          db.heldBills.unshift(body);
        }
      }
      await cloud.saveFullDb(db);
      return res.status(200).json({ success: true, heldBills: db.heldBills });
    }

    // DELETE /api/held-bills?id=...
    if (req.method === 'DELETE') {
      const url = req.url || '';
      const parts = url.split('/');
      const lastPart = parts[parts.length - 1].split('?')[0];
      const targetId = (lastPart && lastPart !== 'held-bills') ? lastPart : (req.query ? req.query.id : null);

      if (targetId) {
        db.heldBills = db.heldBills.filter(h => String(h.id) !== String(targetId) && String(h.token) !== String(targetId));
      } else {
        db.heldBills = [];
      }
      await cloud.saveFullDb(db);
      return res.status(200).json({ success: true, heldBills: db.heldBills });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('/api/held-bills error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
};
