// Vercel Serverless Function: /api/sync (Powered by Persistent Cloud Storage + SQLite)
const cloud = require('../lib/cloud-storage');
const sqlite = require('../lib/sqlite-db');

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
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    if (req.method === 'POST' || req.method === 'PUT') {
      const body = await parseBody(req);
      if (body && typeof body === 'object') {
        // Only write the fields explicitly sent in body so partial syncs (e.g. heldBills/orders)
        // NEVER overwrite menu items, categories, or settings in MongoDB!
        const partialUpdate = { ...body };
        if (!Array.isArray(body.items) || body.items.length === 0) {
          delete partialUpdate.items;
        }
        if (!Array.isArray(body.categories) || body.categories.length === 0) {
          delete partialUpdate.categories;
        }
        await cloud.saveFullDb(partialUpdate);
        const current = await cloud.getFullDb();
        try { await sqlite.saveSyncState(current); } catch (_) {}
        return res.status(200).json({ success: true, state: current });
      }
      return res.status(400).json({ error: 'Invalid sync payload' });
    }

    const fullState = await cloud.getFullDb();
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.status(200).json({ success: true, state: fullState });
  } catch (err) {
    console.error('/api/sync error:', err);
    return res.status(500).json({ error: 'Sync failed', details: err.message });
  }
};
