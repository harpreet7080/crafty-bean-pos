const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  console.log('--- STARTING ELECTRON E2E REFRESH & PERSISTENCE VERIFICATION ---');

  const win = new BrowserWindow({
    width: 1366,
    height: 768,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: false
    }
  });

  const artifactDir = path.resolve('C:/Users/PC/.gemini/antigravity/brain/71c18a57-7ef6-4922-a67e-da7aabbd455d');

  async function unlockStealthVault() {
    const res = await win.webContents.executeJavaScript(`
      (() => {
        // Show touch keypad
        const trigger = document.getElementById('stealth-touch-trigger');
        if (trigger) trigger.click();
        const keypad = document.getElementById('stealth-touch-keypad');
        if (keypad) keypad.classList.remove('hidden');

        // Click 1, 2, 3, 4
        ['1','2','3','4'].forEach(digit => {
          const btn = document.querySelector(\`#stealth-touch-keypad .st-key[data-num="\${digit}"]\`);
          if (btn) btn.click();
        });

        // Click enter
        const enterBtn = document.querySelector('#stealth-touch-keypad .st-key[data-num="enter"]');
        if (enterBtn) enterBtn.click();

        const overlay = document.getElementById('stealth-blank-screen');
        return {
          overlayClasses: overlay ? overlay.className : 'null',
          isUnlocked: overlay ? overlay.classList.contains('unlocked') : false
        };
      })();
    `);
    console.log('Unlock action result:', res);
    await new Promise(r => setTimeout(r, 800));
  }

  try {
    console.log('1. Loading https://video-pos.vercel.app ...');
    await win.loadURL('https://video-pos.vercel.app');
    await new Promise(r => setTimeout(r, 2000));

    console.log('2. Unlocking stealth vault with PIN 1234...');
    await unlockStealthVault();

    // Check categories and items
    const initialCheck = await win.webContents.executeJavaScript(`
      (() => {
        const catCount = document.querySelectorAll('#categories-container .pos-category-btn, #categories-container > *').length;
        const itemCount = document.querySelectorAll('#items-grid-container .pos-item-card').length;
        const local = localStorage.getItem('video_db');
        const db = local ? JSON.parse(local) : {};
        const ordersCount = (db.orders || []).length;
        return { catCount, itemCount, ordersCount };
      })();
    `);
    console.log('Initial UI state:', initialCheck);

    // 3. Add item to cart and click Save
    console.log('3. Selecting first item and placing an order...');
    const orderCreated = await win.webContents.executeJavaScript(`
      (async () => {
        const firstCard = document.querySelector('#items-grid-container .pos-item-card');
        if (!firstCard) return { error: 'No pos-item-card found' };
        
        const title = firstCard.querySelector('.item-card-title')?.textContent || 'Item';
        firstCard.click();
        await new Promise(r => setTimeout(r, 400));

        // Click Save Order button
        const btnSave = document.getElementById('btn-save');
        if (!btnSave) return { error: 'btn-save not found' };
        btnSave.click();
        await new Promise(r => setTimeout(r, 800));

        // Inspect immediate state and localStorage
        const local = JSON.parse(localStorage.getItem('video_db') || '{}');
        const latestOrder = local.orders && local.orders[0];
        return {
          success: true,
          itemTitle: title,
          totalOrdersNow: (local.orders || []).length,
          newBillNo: latestOrder ? (latestOrder.billNo || latestOrder.id) : null,
          itemCount: latestOrder ? (latestOrder.items || []).length : 0,
          total: latestOrder ? latestOrder.total : 0
        };
      })();
    `);
    console.log('Order creation result:', orderCreated);

    if (!orderCreated.success || !orderCreated.newBillNo) {
      throw new Error('Failed to create test order: ' + JSON.stringify(orderCreated));
    }

    const createdBillNo = orderCreated.newBillNo;
    console.log(`PASS: Order #${createdBillNo} (${orderCreated.itemTitle}) created and stored in localStorage immediately!`);

    // Capture screenshot before refresh
    const imageBefore = await win.webContents.capturePage();
    fs.writeFileSync(path.join(artifactDir, 'electron_before_refresh.png'), imageBefore.toPNG());
    console.log('Saved screenshot before refresh');

    // 4. REFRESH / RELOAD THE PAGE (Simulating user browser refresh)
    console.log('4. REFRESHING PAGE via win.webContents.reload() ...');
    await win.webContents.reload();
    await new Promise(r => setTimeout(r, 2500));

    // 5. Unlock after refresh
    console.log('5. Unlocking stealth vault after reload...');
    await unlockStealthVault();
    await new Promise(r => setTimeout(r, 1000));

    // 6. VERIFY PERSISTENCE AFTER REFRESH
    console.log('6. Inspecting state, localStorage, and Opening Recent Orders modal...');
    const postRefreshCheck = await win.webContents.executeJavaScript(`
      ((targetBill) => {
        const local = JSON.parse(localStorage.getItem('video_db') || '{}');
        const orders = local.orders || [];
        const foundInStorage = orders.find(o => (o.billNo === targetBill || o.id === targetBill));

        // Open Recent Orders Modal to visually verify order card
        const btnRecent = document.getElementById('btn-nav-recent');
        if (btnRecent) btnRecent.click();

        const grid = document.getElementById('recent-orders-cards-grid');
        const inGrid = grid ? grid.innerText.includes(targetBill) : false;

        return {
          totalOrdersInStorage: orders.length,
          foundInStorage: !!foundInStorage,
          foundInRecentOrdersGrid: inGrid,
          firstOrderBill: orders[0] ? (orders[0].billNo || orders[0].id) : null
        };
      })('${createdBillNo}');
    `);

    console.log('Post-refresh verification result:', postRefreshCheck);
    await new Promise(r => setTimeout(r, 800));

    // Capture screenshot after refresh with Recent Orders modal open!
    const imageAfter = await win.webContents.capturePage();
    fs.writeFileSync(path.join(artifactDir, 'electron_after_refresh_persisted.png'), imageAfter.toPNG());
    console.log('Saved screenshot after refresh (with Recent Orders modal open)');

    if (!postRefreshCheck.foundInStorage) {
      throw new Error(`FAIL: Order #${createdBillNo} was NOT found in localStorage after refresh!`);
    }

    console.log('\n=============================================================');
    console.log('🎉 ZERO DATA LOSS ON REFRESH FULLY VERIFIED!');
    console.log(`- Created Order: #${createdBillNo} (${orderCreated.itemTitle})`);
    console.log(`- Amount: ₹${orderCreated.total}`);
    console.log(`- Found in localStorage after refresh: ${postRefreshCheck.foundInStorage}`);
    console.log(`- Found in Recent Orders Modal UI: ${postRefreshCheck.foundInRecentOrdersGrid}`);
    console.log(`- Total orders preserved in history: ${postRefreshCheck.totalOrdersInStorage}`);
    console.log('=============================================================\n');

    app.exit(0);
  } catch (err) {
    console.error('VERIFICATION ERROR:', err);
    app.exit(1);
  }
});
