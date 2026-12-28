const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1366, height: 768, show: false });
  await win.loadURL('https://video-pos.vercel.app');
  await new Promise(r => setTimeout(r, 2000));

  // Unlock with keypad
  await win.webContents.executeJavaScript(`
    (() => {
      const trigger = document.getElementById('stealth-touch-trigger');
      if (trigger) trigger.click();
      const keypad = document.getElementById('stealth-touch-keypad');
      if (keypad) keypad.classList.remove('hidden');
      ['1','2','3','4'].forEach(d => {
        const btn = document.querySelector('#stealth-touch-keypad .st-key[data-num="' + d + '"]');
        if (btn) btn.click();
      });
      const enter = document.querySelector('#stealth-touch-keypad .st-key[data-num="enter"]');
      if (enter) enter.click();
    })();
  `);
  await new Promise(r => setTimeout(r, 1000));

  // Open Recent Orders Page
  await win.webContents.executeJavaScript(`
    (() => {
      const btn = document.getElementById('btn-nav-recent');
      if (btn) btn.click();
    })();
  `);
  await new Promise(r => setTimeout(r, 1000));

  const img = await win.webContents.capturePage();
  const artifactDir = path.resolve('C:/Users/PC/.gemini/antigravity/brain/71c18a57-7ef6-4922-a67e-da7aabbd455d');
  fs.writeFileSync(path.join(artifactDir, 'electron_recent_orders_view.png'), img.toPNG());
  console.log('Saved electron_recent_orders_view.png');
  app.exit(0);
});
