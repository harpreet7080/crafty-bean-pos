// MongoDB Connection & Operations Manager for Crafty Bean POS
const { MongoClient } = require('mongodb');

let cachedClient = null;
let cachedDb = null;

const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || '';
const DB_NAME = process.env.MONGODB_DB_NAME || 'spotify_pos';

async function connectToMongo() {
  if (!MONGODB_URI) {
    return null;
  }

  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  try {
    const client = new MongoClient(MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 15000,
    });

    await client.connect();
    const db = client.db(DB_NAME);

    cachedClient = client;
    cachedDb = db;

    console.log(`[MongoDB] Connected successfully to database: ${DB_NAME}`);
    return { client, db };
  } catch (err) {
    console.error('[MongoDB] Connection error:', err.message);
    return null;
  }
}

async function isMongoConfigured() {
  return !!MONGODB_URI;
}

// 1. Get entire POS database snapshot
async function getFullDbFromMongo() {
  const conn = await connectToMongo();
  if (!conn) return null;
  const { db } = conn;

  try {
    // 1. Settings & Meta
    const metaDoc = await db.collection('meta').findOne({ _id: 'pos_metadata' });

    // 2. Orders (sorted newest first - keep payload lean to protect Vercel bandwidth quota)
    const orders = await db.collection('orders').find({}).sort({ createdAt: -1 }).limit(150).toArray();

    // 3. Held Bills
    const heldBills = await db.collection('held_bills').find({}).sort({ timestamp: -1 }).toArray();

    // 4. Analytics Ledger (keep recent items lean; client localStorage maintains lifetime reports)
    const ledger = await db.collection('analytics_ledger').find({}).sort({ createdAt: -1 }).limit(150).toArray();

    // 5. Categories & Items
    const categoriesDoc = await db.collection('meta').findOne({ _id: 'categories' });
    const itemsDoc = await db.collection('meta').findOne({ _id: 'items' });

    // 6. Voided / Deleted Orders (tombstones for real-time multi-device sync)
    let voidedOrders = [];
    try {
      const voidedDocs = await db.collection('voided_orders').find({}).sort({ deletedAt: -1 }).limit(100).toArray();
      voidedOrders = voidedDocs.map(v => String(v._id || v.id || v.billNo)).filter(Boolean);
    } catch (_) {}

    return {
      settings: (metaDoc && metaDoc.settings) || null,
      categories: (categoriesDoc && categoriesDoc.data) || null,
      items: (itemsDoc && itemsDoc.data) || null,
      orders: orders.map(cleanMongoDoc),
      heldBills: heldBills.map(cleanMongoDoc),
      analyticsLedger: ledger.map(cleanMongoDoc),
      voidedOrders,
      kots: []
    };
  } catch (err) {
    console.error('[MongoDB] getFullDb error:', err.message);
    return null;
  }
}

// 2. Save full POS database snapshot
async function saveFullDbToMongo(data) {
  const conn = await connectToMongo();
  if (!conn) return false;
  const { db } = conn;

  try {
    if (data.settings) {
      await db.collection('meta').updateOne(
        { _id: 'pos_metadata' },
        { $set: { settings: data.settings, updatedAt: new Date() } },
        { upsert: true }
      );
    }

    if (Array.isArray(data.categories) && data.categories.length > 0) {
      await db.collection('meta').updateOne(
        { _id: 'categories' },
        { $set: { data: data.categories, updatedAt: new Date() } },
        { upsert: true }
      );
    }

    if (Array.isArray(data.items) && data.items.length > 0) {
      await db.collection('meta').updateOne(
        { _id: 'items' },
        { $set: { data: data.items, updatedAt: new Date() } },
        { upsert: true }
      );
    }

    if (Array.isArray(data.orders)) {
      const activeIds = data.orders.map(o => String(o.id || o.billNo)).filter(Boolean);
      if (activeIds.length > 0) {
        await db.collection('orders').deleteMany({
          _id: { $nin: activeIds },
          id: { $nin: activeIds }
        });
      } else if (data.orders.length === 0 && data.ordersCleared) {
        await db.collection('orders').deleteMany({});
      }
      for (const order of data.orders) {
        const id = String(order.id || order.billNo);
        if (id) {
          await db.collection('orders').updateOne(
            { _id: id },
            { $set: { ...order, _id: id, updatedAt: new Date() } },
            { upsert: true }
          );
        }
      }
    }

    if (Array.isArray(data.analyticsLedger)) {
      for (const entry of data.analyticsLedger) {
        const id = String(entry.id || entry.billNo);
        if (id) {
          await db.collection('analytics_ledger').updateOne(
            { _id: id },
            { $set: { ...entry, _id: id, updatedAt: new Date() } },
            { upsert: true }
          );
        }
      }
    }

    if (Array.isArray(data.heldBills)) {
      await db.collection('held_bills').deleteMany({});
      if (data.heldBills.length > 0) {
        const docs = data.heldBills.map(h => ({ ...h, _id: String(h.id || h.token) }));
        await db.collection('held_bills').insertMany(docs);
      }
    }

    await touchSyncMeta();
    return true;
  } catch (err) {
    console.error('[MongoDB] saveFullDb error:', err.message);
    return false;
  }
}

// 3. Single Order Operations
async function insertOrUpdateOrderMongo(order) {
  const conn = await connectToMongo();
  if (!conn) return false;
  const { db } = conn;

  try {
    const id = String(order.id || order.billNo || Date.now());
    await db.collection('orders').updateOne(
      { _id: id },
      { $set: { ...order, _id: id, updatedAt: new Date() } },
      { upsert: true }
    );
    await db.collection('analytics_ledger').updateOne(
      { _id: id },
      { $set: { ...order, _id: id, voided: false, updatedAt: new Date() } },
      { upsert: true }
    );
    await touchSyncMeta();
    return true;
  } catch (err) {
    console.error('[MongoDB] insertOrUpdateOrder error:', err.message);
    return false;
  }
}

async function deleteOrderMongo(idOrBillNo) {
  const conn = await connectToMongo();
  if (!conn) return false;
  const { db } = conn;

  try {
    const target = String(idOrBillNo || '').trim();
    if (!target) return false;
    const digitsOnly = target.replace(/\D/g, '');
    const numTarget = parseInt(digitsOnly, 10);

    const conditions = [
      { _id: target },
      { id: target },
      { billNo: target }
    ];

    if (!isNaN(numTarget) && numTarget > 0) {
      conditions.push({ billNo: numTarget });
      conditions.push({ id: `ORD-${numTarget}` });
      conditions.push({ _id: `ORD-${numTarget}` });
      conditions.push({ id: { $regex: `${numTarget}$` } });
      conditions.push({ _id: { $regex: `${numTarget}$` } });
    }

    await db.collection('orders').deleteMany({ $or: conditions });
    await db.collection('analytics_ledger').deleteMany({ $or: conditions });

    // Record tombstone in voided_orders so all other browsers/devices purge this order immediately!
    try {
      await db.collection('voided_orders').updateOne(
        { _id: target },
        { $set: { _id: target, id: target, billNo: isNaN(numTarget) ? target : numTarget, deletedAt: new Date() } },
        { upsert: true }
      );
    } catch (_) {}

    await touchSyncMeta();
    return true;
  } catch (err) {
    console.error('[MongoDB] deleteOrder error:', err.message);
    return false;
  }
}

async function clearOrdersMongo() {
  const conn = await connectToMongo();
  if (!conn) return false;
  const { db } = conn;

  try {
    await db.collection('orders').deleteMany({});
    // Analytics ledger is kept intact so lifetime and monthly reports are preserved!
    await touchSyncMeta();
    return true;
  } catch (err) {
    console.error('[MongoDB] clearOrders error:', err.message);
    return false;
  }
}

// 4. Held Bills Operations
async function saveHeldBillsMongo(heldBills) {
  const conn = await connectToMongo();
  if (!conn) return false;
  const { db } = conn;

  try {
    await db.collection('held_bills').deleteMany({});
    if (Array.isArray(heldBills) && heldBills.length > 0) {
      const docs = heldBills.map(h => ({ ...h, _id: String(h.id || h.token) }));
      await db.collection('held_bills').insertMany(docs);
    }
    await touchSyncMeta();
    return true;
  } catch (err) {
    console.error('[MongoDB] saveHeldBills error:', err.message);
    return false;
  }
}

// 5. Lightweight Sync Metadata (for ETag and 304 Not Modified optimization)
async function getSyncMeta() {
  const conn = await connectToMongo();
  if (!conn) return null;
  const { db } = conn;
  try {
    const meta = await db.collection('meta').findOne({ _id: 'sync_meta' });
    if (meta && meta.v) {
      return String(meta.v);
    }
    const initV = String(Date.now());
    await db.collection('meta').updateOne(
      { _id: 'sync_meta' },
      { $set: { _id: 'sync_meta', v: initV, updatedAt: new Date() } },
      { upsert: true }
    );
    return initV;
  } catch (err) {
    console.warn('[MongoDB] getSyncMeta error:', err.message);
    return null;
  }
}

async function touchSyncMeta() {
  const conn = await connectToMongo();
  if (!conn) return null;
  const { db } = conn;
  const newV = String(Date.now());
  try {
    await db.collection('meta').updateOne(
      { _id: 'sync_meta' },
      { $set: { _id: 'sync_meta', v: newV, updatedAt: new Date() } },
      { upsert: true }
    );
    return newV;
  } catch (err) {
    console.warn('[MongoDB] touchSyncMeta error:', err.message);
    return null;
  }
}

// 6. Menu Items Operations (Persistent Product & Price Updates)
async function getItemsMongo() {
  const conn = await connectToMongo();
  if (!conn) return [];
  const { db } = conn;
  try {
    const doc = await db.collection('meta').findOne({ _id: 'items' });
    return (doc && Array.isArray(doc.data)) ? doc.data : [];
  } catch (err) {
    console.error('[MongoDB] getItems error:', err.message);
    return [];
  }
}

async function saveItemsMongo(items) {
  const conn = await connectToMongo();
  if (!conn) return false;
  const { db } = conn;
  try {
    await db.collection('meta').updateOne(
      { _id: 'items' },
      { $set: { data: items, updatedAt: new Date() } },
      { upsert: true }
    );
    await touchSyncMeta();
    return true;
  } catch (err) {
    console.error('[MongoDB] saveItems error:', err.message);
    return false;
  }
}

async function upsertItemMongo(item) {
  if (!item || !item.id) return null;
  const items = await getItemsMongo();
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Aborting upsertItemMongo: could not load existing items from MongoDB');
  }
  const idx = items.findIndex(i => String(i.id) === String(item.id));
  if (idx >= 0) {
    items[idx] = { ...items[idx], ...item };
  } else {
    items.unshift(item);
  }
  await saveItemsMongo(items);
  return item;
}

async function bulkUpdateItemsMongo(updatedList) {
  if (!Array.isArray(updatedList) || updatedList.length === 0) return 0;
  const items = await getItemsMongo();
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Aborting bulkUpdateItemsMongo: could not load existing items from MongoDB');
  }
  const updateMap = new Map();
  updatedList.forEach(u => {
    if (u && u.id) updateMap.set(String(u.id), u);
  });

  let count = 0;
  for (let i = 0; i < items.length; i++) {
    const u = updateMap.get(String(items[i].id));
    if (u) {
      items[i] = { ...items[i], ...u };
      count++;
      updateMap.delete(String(items[i].id));
    }
  }

  // Any brand new items in updatedList
  for (const remaining of updateMap.values()) {
    items.unshift(remaining);
    count++;
  }

  await saveItemsMongo(items);
  return count;
}

async function deleteItemMongo(itemId) {
  if (!itemId) return false;
  const items = await getItemsMongo();
  const filtered = items.filter(i => String(i.id) !== String(itemId));
  await saveItemsMongo(filtered);
  return true;
}

async function toggleItemStockMongo(itemId, inStock) {
  if (!itemId) return false;
  const items = await getItemsMongo();
  const item = items.find(i => String(i.id) === String(itemId));
  if (item) {
    item.inStock = (inStock !== undefined) ? inStock : !item.inStock;
    await saveItemsMongo(items);
    return true;
  }
  return false;
}

// 7. Store Settings Operations
async function saveSettingsMongo(settings) {
  const conn = await connectToMongo();
  if (!conn) return false;
  const { db } = conn;
  try {
    await db.collection('meta').updateOne(
      { _id: 'pos_metadata' },
      { $set: { settings, updatedAt: new Date() } },
      { upsert: true }
    );
    await touchSyncMeta();
    return true;
  } catch (err) {
    console.error('[MongoDB] saveSettings error:', err.message);
    return false;
  }
}

function cleanMongoDoc(doc) {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

async function getLedgerOrdersMongo(monthKey, summaryOnly = false) {
  const conn = await connectToMongo();
  if (!conn) return null;
  const { db } = conn;

  try {
    const query = {};
    if (monthKey && /^\d{4}-\d{2}$/.test(monthKey)) {
      query.createdAt = { $regex: `^${monthKey}` };
    }

    const projection = summaryOnly
      ? { _id: 1, id: 1, billNo: 1, createdAt: 1, orderType: 1, subtotal: 1, cgst: 1, sgst: 1, total: 1, paymentMode: 1, voided: 1 }
      : undefined;

    const findOpts = projection ? { projection } : {};

    const [ledgerDocs, orderDocs, voidedDocs] = await Promise.all([
      db.collection('analytics_ledger').find(query, findOpts).sort({ createdAt: -1 }).toArray(),
      db.collection('orders').find(query, findOpts).sort({ createdAt: -1 }).toArray(),
      db.collection('voided_orders').find({}, { projection: { _id: 1, id: 1, billNo: 1 } }).toArray().catch(() => [])
    ]);

    const voidedSet = new Set(
      voidedDocs.map(v => String(v._id || v.id || v.billNo || '')).filter(Boolean)
    );

    const merged = new Map();
    for (const doc of [...ledgerDocs, ...orderDocs]) {
      const cleaned = cleanMongoDoc(doc);
      const key = String(cleaned.id || cleaned.billNo || '');
      if (!key || cleaned.voided || voidedSet.has(key)) continue;
      if (!merged.has(key)) {
        merged.set(key, cleaned);
      }
    }

    return Array.from(merged.values()).sort((a, b) => {
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  } catch (err) {
    console.error('[MongoDB] getLedgerOrders error:', err.message);
    return null;
  }
}

module.exports = {
  isMongoConfigured,
  connectToMongo,
  getFullDbFromMongo,
  getLedgerOrdersMongo,
  saveFullDbToMongo,
  insertOrUpdateOrderMongo,
  deleteOrderMongo,
  clearOrdersMongo,
  saveHeldBillsMongo,
  getSyncMeta,
  touchSyncMeta,
  getItemsMongo,
  saveItemsMongo,
  upsertItemMongo,
  bulkUpdateItemsMongo,
  deleteItemMongo,
  toggleItemStockMongo,
  saveSettingsMongo
};
