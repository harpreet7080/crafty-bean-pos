// Vercel Serverless Function: /api/orders (Powered by Persistent Cloud Storage + SQLite)
const cloud = require('../lib/cloud-storage');
const sqlite = require('../lib/sqlite-db');

async function parseBody(req) {
  if (req.body) {
    if (typeof req.body === 'string') {
      try { return JSON.parse(req.body); } catch (_) { return {}; }
    }
    return req.body;
  }
  if (req.complete || req.readableEnded || req.method === 'GET' || req.headers['content-length'] === '0') {
    return {};
  }
  return new Promise((resolve) => {
    let raw = '';
    const timer = setTimeout(() => resolve({}), 2000);
    req.on('data', chunk => { raw += chunk.toString(); });
    req.on('end', () => {
      clearTimeout(timer);
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (_) { resolve({}); }
    });
    req.on('error', () => {
      clearTimeout(timer);
      resolve({});
    });
  });
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const url = req.url || '';

  try {
    // 1. GET /api/orders (supports ?ledger=1&month=YYYY-MM&summary=1 for lightweight historical PDF)
    if (req.method === 'GET') {
      const urlObj = new URL(url, 'http://localhost');
      const ledgerParam = req.query?.ledger || urlObj.searchParams.get('ledger');
      const monthParam = req.query?.month || urlObj.searchParams.get('month');
      const summaryParam = req.query?.summary || urlObj.searchParams.get('summary');
      const isSummary = summaryParam === '1' || summaryParam === 'true';
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');

      if (ledgerParam === '1' || ledgerParam === 'true' || (monthParam && /^\d{4}-\d{2}$/.test(monthParam))) {
        const ledgerOrders = await cloud.getLedgerOrders(monthParam || null, isSummary);
        return res.status(200).json(ledgerOrders || []);
      }

      const full = await cloud.getFullDb();
      return res.status(200).json(full.orders || []);
    }

    // 2. Clear all orders: POST /api/orders/clear-all
    if (url.includes('clear-all') && req.method === 'POST') {
      await cloud.clearOrders();
      try { await sqlite.clearOrdersTable(); } catch (_) {}
      return res.status(200).json({ success: true, message: 'All orders cleared from persistent cloud' });
    }

    // 3. Delete single order: DELETE /api/orders?id=... or URL id or body
    if (req.method === 'DELETE') {
      const urlObj = new URL(url, 'http://localhost');
      const queryId = req.query?.id || urlObj.searchParams.get('id');
      const queryBill = req.query?.billNo || urlObj.searchParams.get('billNo');

      const parts = urlObj.pathname.split('/').filter(Boolean);
      const lastPart = parts.length > 0 ? parts[parts.length - 1] : null;
      const pathId = (lastPart && lastPart !== 'orders') ? lastPart : null;

      let body = {};
      try { body = await parseBody(req); } catch (_) {}
      const bodyId = body?.id || body?.billNo;

      const targetId = queryId || queryBill || pathId || bodyId;

      if (!targetId) {
        return res.status(400).json({ error: 'Missing order ID to delete' });
      }

      await cloud.deleteOrder(targetId);
      try {
        if (typeof sqlite.deleteOrderById === 'function') {
          await sqlite.deleteOrderById(targetId);
        }
      } catch (_) {}

      return res.status(200).json({ success: true, message: `Order #${targetId} deleted from persistent cloud` });
    }

    const body = await parseBody(req);

    // 4. Save / Update order: POST /api/orders
    if (req.method === 'POST' || req.method === 'PUT') {
      if (!body || (typeof body === 'object' && Object.keys(body).length === 0)) {
        return res.status(400).json({ error: 'Missing or empty order body' });
      }
      const saved = await cloud.insertOrUpdateOrder(body);
      try { await sqlite.insertOrUpdateOrder(body); } catch (_) {}
      return res.status(200).json({ success: true, order: saved });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('/api/orders error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
};
