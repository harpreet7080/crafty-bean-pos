// Vercel Serverless Function: /api/db (Powered by Persistent Cloud Storage + SQLite)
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
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, If-None-Match');
  res.setHeader('Access-Control-Expose-Headers', 'ETag');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    if (req.method === 'POST' || req.method === 'PUT') {
      const body = await parseBody(req);
      if (body && typeof body === 'object') {
        await cloud.saveFullDb(body);
        try { await sqlite.saveSyncState(body); } catch (_) {}
        const version = await cloud.getSyncMeta();
        if (version) {
          res.setHeader('ETag', `"${version}"`);
        }
        return res.status(200).json({ success: true, message: 'Database saved' });
      }
      return res.status(400).json({ error: 'Invalid state payload' });
    }

    // Default: GET
    // Fast conditional ETag check to save bandwidth & prevent quota exhaustion!
    const clientEtag = req.headers['if-none-match'];
    let currentVersion = null;
    try {
      currentVersion = await cloud.getSyncMeta();
    } catch (_) {}

    if (currentVersion && clientEtag) {
      const cleanClient = String(clientEtag).replace(/^W\//, '').replace(/["']/g, '').trim();
      const cleanServer = String(currentVersion).replace(/["']/g, '').trim();
      if (cleanClient === cleanServer) {
        res.setHeader('ETag', `"${cleanServer}"`);
        res.setHeader('Cache-Control', 'private, no-cache, must-revalidate');
        return res.status(304).end();
      }
    }

    const fullState = await cloud.getFullDb();
    const versionHeader = currentVersion || Date.now().toString();
    res.setHeader('ETag', `"${versionHeader}"`);
    res.setHeader('Cache-Control', 'private, no-cache, must-revalidate');
    return res.status(200).json(fullState);
  } catch (err) {
    console.error('/api/db error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
};
