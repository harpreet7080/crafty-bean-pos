const fs = require('fs');
const path = require('path');
const mongo = require('./mongodb');

const LOCAL_JSON_PATH = path.join(process.cwd(), 'data', 'db.json');

// Vercel Blob operations are completely DISABLED to preserve user quota!
function isCloud() {
  return false;
}

function getLocalDb() {
  try {
    if (fs.existsSync(LOCAL_JSON_PATH)) {
      return JSON.parse(fs.readFileSync(LOCAL_JSON_PATH, 'utf8'));
    }
  } catch (err) {
    console.warn('Error reading local db.json:', err);
  }
  return {
    settings: {
      restaurantName: "Crafty Bean",
      tagline: "SHAHKOT 03ILYPS9916L1ZU",
      city: "SHAHKOT",
      gstin: "03ILYPS9916L1ZU",
      currency: "₹"
    },
    categories: [],
    items: [],
    tables: [],
    orders: [],
    heldBills: [],
    kots: [],
    analyticsLedger: [],
    voidedOrders: []
  };
}

let memoryDbCache = null;

async function getFullDb() {
  // 1. Try MongoDB first (Fast, unlimited document database!)
  try {
    if (await mongo.isMongoConfigured()) {
      const mDb = await mongo.getFullDbFromMongo();
      if (mDb) {
        const local = getLocalDb();
        if (!Array.isArray(mDb.categories) || mDb.categories.length === 0) mDb.categories = local.categories || [];
        if (!Array.isArray(mDb.items) || mDb.items.length === 0) mDb.items = local.items || [];
        if (!mDb.settings) mDb.settings = local.settings;
        memoryDbCache = mDb;
        return mDb;
      }
    }
  } catch (err) {
    console.warn('MongoDB read notice:', err.message);
  }

  // 2. Return memory cache if available
  if (memoryDbCache) {
    return memoryDbCache;
  }

  // 3. Fallback to local JSON template
  const local = getLocalDb();
  memoryDbCache = local;
  return local;
}

async function saveFullDb(data) {
  if (!data || typeof data !== 'object') return false;

  // 1. Save to MongoDB first (only updates fields explicitly present in `data`,
  //    never backfilling `items` or `categories` from local db.json defaults!)
  try {
    if (await mongo.isMongoConfigured()) {
      await mongo.saveFullDbToMongo(data);
    }
  } catch (err) {
    console.error('MongoDB save error:', err.message);
  }

  // Update in-memory cache cleanly without clobbering existing items/categories
  if (memoryDbCache && typeof memoryDbCache === 'object') {
    memoryDbCache = { ...memoryDbCache, ...data };
  }

  // 2. Also save to local disk if writable (preserving existing local items/categories)
  try {
    const local = getLocalDb();
    const diskData = { ...local, ...data };
    fs.writeFileSync(LOCAL_JSON_PATH, JSON.stringify(diskData, null, 2), 'utf8');
  } catch (_) {}

  return true;
}

// Order Operations
async function insertOrUpdateOrder(order) {
  if (!order) return null;

  // 1. Write directly to MongoDB if available
  try {
    if (await mongo.isMongoConfigured()) {
      await mongo.insertOrUpdateOrderMongo(order);
      return order;
    }
  } catch (err) {
    console.error('MongoDB insertOrder error, falling back:', err.message);
  }

  const db = await getFullDb();
  if (!Array.isArray(db.orders)) db.orders = [];
  if (!Array.isArray(db.analyticsLedger)) db.analyticsLedger = [];

  const id = String(order.id || order.billNo || Date.now());
  const existingIdx = db.orders.findIndex(o => String(o.id || o.billNo) === id);
  if (existingIdx >= 0) {
    db.orders[existingIdx] = { ...db.orders[existingIdx], ...order };
  } else {
    db.orders.unshift(order);
  }

  const ledgerIdx = db.analyticsLedger.findIndex(o => String(o.id || o.billNo) === id);
  if (ledgerIdx >= 0) {
    db.analyticsLedger[ledgerIdx] = { ...db.analyticsLedger[ledgerIdx], ...order };
  } else {
    db.analyticsLedger.unshift(order);
  }

  await saveFullDb(db);
  return order;
}

async function deleteOrder(idOrBillNo) {
  try {
    if (await mongo.isMongoConfigured()) {
      return await mongo.deleteOrderMongo(idOrBillNo);
    }
  } catch (err) {
    console.warn('[Cloud] deleteOrder error:', err.message);
  }

  const db = await getFullDb();
  const target = String(idOrBillNo || '').trim();
  const digitsOnly = target.replace(/\D/g, '');
  const numTarget = parseInt(digitsOnly, 10);

  function matches(o) {
    if (!o) return false;
    const oId = String(o.id || '');
    const oBill = String(o.billNo || '');
    if (oId === target || oBill === target) return true;
    if (!isNaN(numTarget) && numTarget > 0) {
      if (o.billNo === numTarget || String(o.billNo) === String(numTarget)) return true;
      if (oId.endsWith(String(numTarget))) return true;
    }
    return false;
  }

  if (Array.isArray(db.orders)) {
    db.orders = db.orders.filter(o => !matches(o));
  }
  if (Array.isArray(db.analyticsLedger)) {
    db.analyticsLedger = db.analyticsLedger.filter(o => !matches(o));
  }
  await saveFullDb(db);
  return true;
}

async function clearOrders() {
  try {
    if (await mongo.isMongoConfigured()) {
      return await mongo.clearOrdersMongo();
    }
  } catch (err) {
    console.warn('[Cloud] clearOrders error:', err.message);
  }

  const db = await getFullDb();
  db.orders = [];
  await saveFullDb(db);
  return true;
}

// Held Bill Operations
async function saveHeldBills(heldBills) {
  try {
    if (await mongo.isMongoConfigured()) {
      await mongo.saveHeldBillsMongo(heldBills);
    }
  } catch (_) {}

  const db = await getFullDb();
  db.heldBills = Array.isArray(heldBills) ? heldBills : [];
  await saveFullDb(db);
  return true;
}

async function clearHeldBills() {
  const db = await getFullDb();
  db.heldBills = [];
  await saveFullDb(db);
  return true;
}

let localVersion = Date.now().toString();

async function getSyncMeta() {
  try {
    if (await mongo.isMongoConfigured()) {
      const v = await mongo.getSyncMeta();
      if (v) return v;
    }
  } catch (_) {}
  return localVersion;
}

async function touchSyncMeta() {
  memoryDbCache = null;
  localVersion = Date.now().toString();
  try {
    if (await mongo.isMongoConfigured()) {
      return await mongo.touchSyncMeta();
    }
  } catch (_) {}
  return localVersion;
}

async function getItems() {
  try {
    if (await mongo.isMongoConfigured()) {
      return await mongo.getItemsMongo();
    }
  } catch (_) {}
  const db = await getFullDb();
  return db.items || [];
}

async function upsertItem(item) {
  memoryDbCache = null;
  try {
    if (await mongo.isMongoConfigured()) {
      return await mongo.upsertItemMongo(item);
    }
  } catch (_) {}
  const db = await getFullDb();
  if (!Array.isArray(db.items)) db.items = [];
  const idx = db.items.findIndex(i => String(i.id) === String(item.id));
  if (idx >= 0) db.items[idx] = { ...db.items[idx], ...item };
  else db.items.unshift(item);
  await saveFullDb(db);
  return item;
}

async function bulkUpdateItems(updatedList) {
  memoryDbCache = null;
  try {
    if (await mongo.isMongoConfigured()) {
      return await mongo.bulkUpdateItemsMongo(updatedList);
    }
  } catch (_) {}
  const db = await getFullDb();
  if (!Array.isArray(db.items)) db.items = [];
  const updateMap = new Map();
  (updatedList || []).forEach(u => { if (u && u.id) updateMap.set(String(u.id), u); });
  for (let i = 0; i < db.items.length; i++) {
    const u = updateMap.get(String(db.items[i].id));
    if (u) { db.items[i] = { ...db.items[i], ...u }; updateMap.delete(String(db.items[i].id)); }
  }
  for (const remaining of updateMap.values()) { db.items.unshift(remaining); }
  await saveFullDb(db);
  return true;
}

async function deleteItem(itemId) {
  memoryDbCache = null;
  try {
    if (await mongo.isMongoConfigured()) {
      return await mongo.deleteItemMongo(itemId);
    }
  } catch (_) {}
  const db = await getFullDb();
  if (Array.isArray(db.items)) {
    db.items = db.items.filter(i => String(i.id) !== String(itemId));
    await saveFullDb(db);
  }
  return true;
}

async function toggleItemStock(itemId, inStock) {
  memoryDbCache = null;
  try {
    if (await mongo.isMongoConfigured()) {
      return await mongo.toggleItemStockMongo(itemId, inStock);
    }
  } catch (_) {}
  const db = await getFullDb();
  if (Array.isArray(db.items)) {
    const item = db.items.find(i => String(i.id) === String(itemId));
    if (item) {
      item.inStock = (inStock !== undefined) ? inStock : !item.inStock;
      await saveFullDb(db);
    }
  }
  return true;
}

async function saveSettings(settings) {
  memoryDbCache = null;
  try {
    if (await mongo.isMongoConfigured()) {
      return await mongo.saveSettingsMongo(settings);
    }
  } catch (_) {}
  const db = await getFullDb();
  db.settings = { ...db.settings, ...settings };
  await saveFullDb(db);
  return true;
}

async function getLedgerOrders(monthKey, summaryOnly = false) {
  try {
    if (await mongo.isMongoConfigured()) {
      const mOrders = await mongo.getLedgerOrdersMongo(monthKey, summaryOnly);
      if (Array.isArray(mOrders)) return mOrders;
    }
  } catch (err) {
    console.warn('MongoDB getLedgerOrders notice:', err.message);
  }

  const db = await getFullDb();
  const source = (Array.isArray(db.analyticsLedger) && db.analyticsLedger.length > 0)
    ? db.analyticsLedger
    : (db.orders || []);
  return source.filter(o => {
    if (o.voided) return false;
    if (monthKey && /^\d{4}-\d{2}$/.test(monthKey)) {
      return o.createdAt && o.createdAt.startsWith(monthKey);
    }
    return true;
  });
}

module.exports = {
  getFullDb,
  getLedgerOrders,
  saveFullDb,
  insertOrUpdateOrder,
  deleteOrder,
  clearOrders,
  saveHeldBills,
  clearHeldBills,
  getSyncMeta,
  touchSyncMeta,
  getItems,
  upsertItem,
  bulkUpdateItems,
  deleteItem,
  toggleItemStock,
  saveSettings
};
