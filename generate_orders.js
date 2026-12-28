const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'data', 'db.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

// Base items pool
const items = db.items;
if (!items || items.length === 0) {
    console.error('No items found in db.json');
    process.exit(1);
}

const paymentModes = ['Cash', 'Cash', 'UPI', 'UPI', 'Card', 'Swiggy', 'Zomato'];
const orderTypes = ['dine-in', 'dine-in', 'dine-in', 'delivery', 'pick-up'];
const tables = ['Table 1', 'Table 2', 'Table 3', 'Table 4', 'Table 5', 'Table 6', 'Table 7', 'Table 8'];

// Realistic item weights (popular items get picked more often)
const popularItemNames = [
    'Double Cheese Margherita Pizza',
    'Cheesy Garlic Breads',
    'Stuffed Garlic Breads',
    'Farm House Pizza',
    'Crispy Paneer Burger',
    'White Sauce Alfredo Pasta',
    'Red Sauce Arrabbiata Pasta',
    'Cold Coffee with Ice Cream',
    'Choco Lava Cake',
    'Chicken Garlic Breads',
    'Paneer Makhani Pizza',
    'Water Bottle'
];

const popularItems = items.filter(i => popularItemNames.some(p => i.name.toLowerCase().includes(p.toLowerCase())));
const allItemsPool = popularItems.length > 5 ? popularItems.concat(items.slice(0, 40)) : items;

function getRandomItem() {
    return allItemsPool[Math.floor(Math.random() * allItemsPool.length)];
}

const orders = [];
let billCounter = 1001;
let kotCounter = 101;

// Target date: Nov 6, 2026 (or current year)
const now = new Date('2026-11-06T20:30:00');

// Realistic restaurant rush hours (lunch rush 1-2 PM, dinner rush 7-9 PM)
const rushHourPool = [11, 12, 12, 13, 13, 13, 14, 14, 15, 16, 17, 18, 18, 19, 19, 20, 20, 20, 21, 21, 22];

// 1. Generate orders throughout 11:00 AM to 10:00 PM local time
function generateDayOrders(targetDate, count, minHour = 11, maxHour = 22) {
    for (let i = 0; i < count; i++) {
        const d = new Date(targetDate);
        const hour = rushHourPool[Math.floor(Math.random() * rushHourPool.length)];
        const min = Math.floor(Math.random() * 60);
        d.setHours(hour, min, Math.floor(Math.random() * 60));

        const orderType = orderTypes[Math.floor(Math.random() * orderTypes.length)];
        const payMode = paymentModes[Math.floor(Math.random() * paymentModes.length)];
        const table = orderType === 'dine-in' ? tables[Math.floor(Math.random() * tables.length)] : (orderType === 'delivery' ? 'Delivery #D' + (i + 1) : 'Takeaway');

        const itemCount = Math.floor(1 + Math.random() * 3);
        const orderItems = [];
        let subtotal = 0;

        for (let j = 0; j < itemCount; j++) {
            const baseItem = getRandomItem();
            const qty = Math.random() > 0.75 ? 2 : 1;
            const itemPrice = baseItem.price;
            subtotal += itemPrice * qty;

            orderItems.push({
                id: 'it_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
                itemId: baseItem.id,
                name: baseItem.name,
                price: itemPrice,
                qty: qty,
                categoryId: baseItem.categoryId,
                isVeg: baseItem.isVeg,
                variantName: baseItem.variants ? 'Regular' : '',
                addons: [],
                notes: ''
            });
        }

        const cgst = parseFloat((subtotal * 0.025).toFixed(2));
        const sgst = parseFloat((subtotal * 0.025).toFixed(2));
        const pkg = orderType === 'delivery' ? 15 : 0;
        const total = parseFloat((subtotal + cgst + sgst + pkg).toFixed(2));

        orders.push({
            id: 'CB-' + billCounter,
            billNo: 'CB-' + billCounter,
            kotNo: 'KOT-' + kotCounter,
            orderType: orderType,
            table: table,
            pax: orderType === 'dine-in' ? Math.floor(1 + Math.random() * 4) : 1,
            customer: {
                name: Math.random() > 0.4 ? ['Vikram Singh', 'Simran Kaur', 'Amanpreet', 'Rajesh Kumar', 'Harpreet'][Math.floor(Math.random() * 5)] : '',
                phone: Math.random() > 0.4 ? '98150' + Math.floor(10000 + Math.random() * 90000) : '',
                address: orderType === 'delivery' ? 'Model Town, Shahkot' : ''
            },
            notes: Math.random() > 0.7 ? 'Less spicy' : '',
            items: orderItems,
            subtotal: subtotal,
            cgst: cgst,
            sgst: sgst,
            packaging: pkg,
            total: total,
            paymentMode: payMode,
            isPaid: true,
            status: 'Completed',
            createdAt: d.toISOString()
        });

        billCounter++;
        kotCounter++;
    }
}

// 1. Today (Nov 6)
generateDayOrders('2026-11-06T00:00:00Z', 24);

// 2. Yesterday (Nov 5)
generateDayOrders('2026-11-05T00:00:00Z', 28);

// 3. Past 6 days (Oct 31 to Nov 4) -> Total last 7 days ~160 orders
for (let d = 4; d >= 0; d--) {
    const dayDate = new Date('2026-11-06T00:00:00Z');
    dayDate.setUTCDate(dayDate.getUTCDate() - (6 - d));
    generateDayOrders(dayDate.toISOString(), Math.floor(20 + Math.random() * 12));
}

// 4. Past 30 days (Oct 8 to Oct 30) -> Total last 30 days ~550 orders
for (let d = 7; d < 30; d++) {
    const dayDate = new Date('2026-11-06T00:00:00Z');
    dayDate.setUTCDate(dayDate.getUTCDate() - d);
    generateDayOrders(dayDate.toISOString(), Math.floor(16 + Math.random() * 10));
}

// 5. Past Months: October 2026, September 2026, August 2026, July 2026, June 2026
const monthConfigs = [
    { year: 2026, month: 9, days: 31, avgOrdersPerDay: 18 },  // October
    { year: 2026, month: 8, days: 30, avgOrdersPerDay: 17 },  // September
    { year: 2026, month: 7, days: 31, avgOrdersPerDay: 16 },  // August
    { year: 2026, month: 6, days: 30, avgOrdersPerDay: 15 },  // July
    { year: 2026, month: 5, days: 30, avgOrdersPerDay: 14 }   // June
];

monthConfigs.forEach(m => {
    // Generate samples for each month
    for (let day = 1; day <= m.days; day += 2) { // sample every other day
        const d = new Date(Date.UTC(m.year, m.month, day));
        generateDayOrders(d.toISOString(), Math.floor(12 + Math.random() * 8));
    }
});

// Sort newest first
orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

console.log(`Generated ${orders.length} realistic orders.`);
db.orders = orders;

// Update cash flow summary
const todayOrders = orders.filter(o => o.createdAt.startsWith('2026-11-06'));
const todayCash = todayOrders.filter(o => o.paymentMode === 'Cash').reduce((sum, o) => sum + o.total, 0);
const todayTotal = todayOrders.reduce((sum, o) => sum + o.total, 0);

db.cashFlow = {
    openingCash: 2500,
    cashSales: Math.round(todayCash),
    expensesPaid: 1850,
    withdrawals: 0,
    currentCash: Math.round(2500 + todayCash - 1850)
};

fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
console.log(`Saved to ${dbPath}. Today's revenue: ₹${todayTotal.toFixed(2)}, Orders today: ${todayOrders.length}`);
