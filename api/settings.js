// Vercel Serverless Function: /api/settings (Persistent Store Settings in MongoDB)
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
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    if (req.method === 'GET') {
      const full = await cloud.getFullDb();
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      return res.status(200).json(full.settings || {});
    }

    if (req.method === 'POST' || req.method === 'PUT') {
      const body = await parseBody(req);
      if (body && typeof body === 'object') {
        await cloud.saveSettings(body);
        return res.status(200).json({ success: true, settings: body });
      }
      return res.status(400).json({ error: 'Invalid settings payload' });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('/api/settings error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
};
