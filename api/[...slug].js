// Vercel Serverless Function: SQLite Router for /api/*
const sqlite = require('../lib/sqlite-db');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, PUT, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const slug = req.query.slug || [];
  const endpoint = Array.isArray(slug) ? slug.join('/') : slug;

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) {}
  }

  try {
    // 1. /api/sync (Full state bidirectional sync)
    if (endpoint === 'sync' && (req.method === 'POST' || req.method === 'PUT')) {
      if (body && typeof body === 'object') {
        await sqlite.saveSyncState(body);
        const fullState = await sqlite.getFullState();
        return res.status(200).json({ success: true, state: fullState });
      }
      return res.status(400).json({ error: 'Invalid sync payload' });
    }

    // 2. /api/orders/clear-all
    if (endpoint === 'orders/clear-all' && req.method === 'POST') {
      await sqlite.clearOrdersTable();
      return res.status(200).json({ success: true, message: 'All orders cleared from SQLite' });
    }

    // 3. /api/orders (Create/Update or List)
    if (endpoint === 'orders' || endpoint.startsWith('orders/')) {
      if (req.method === 'GET') {
        const full = await sqlite.getFullState();
        return res.status(200).json(full.orders || []);
      }

      if (req.method === 'POST' || req.method === 'PUT') {
        if (!body) return res.status(400).json({ error: 'Missing order body' });
        const saved = await sqlite.insertOrUpdateOrder(body);
        return res.status(200).json({ success: true, order: saved });
      }

      if (req.method === 'DELETE') {
        const parts = endpoint.split('/');
        const orderId = parts[1];
        if (orderId) {
          await sqlite.deleteOrderById(orderId);
          return res.status(200).json({ success: true, deletedId: orderId });
        }
        return res.status(400).json({ error: 'Missing order ID for deletion' });
      }
    }

    // Fallback response
    return res.status(200).json({ success: true, endpoint, timestamp: new Date().toISOString() });
  } catch (err) {
    console.error(`SQLite /api/${endpoint} error:`, err);
    return res.status(500).json({ error: 'Database operation failed', details: err.message });
  }
};
