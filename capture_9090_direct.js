const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1366, height: 768, show: false });
  await win.loadURL('https://video-pos.vercel.app');
  await new Promise(r => setTimeout(r, 2000));

  // Enter 9090
  const info = await win.webContents.executeJavaScript(`
    (() => {
      const trigger = document.getElementById('stealth-touch-trigger');
      if (trigger) trigger.click();
      const keypad = document.getElementById('stealth-touch-keypad');
      if (keypad) keypad.classList.remove('hidden');

      ['9','0','9','0'].forEach(d => {
        const btn = document.querySelector('#stealth-touch-keypad .st-key[data-num="' + d + '"]');
        if (btn) btn.click();
      });

      const overlay = document.getElementById('stealth-blank-screen');
      const appRoot = document.getElementById('app-root');
      return {
        overlayDisplay: overlay ? window.getComputedStyle(overlay).display : null,
        appRootVis: appRoot ? window.getComputedStyle(appRoot).visibility : null,
        appRootOpacity: appRoot ? window.getComputedStyle(appRoot).opacity : null,
        unlockedClass: overlay?.classList.contains('unlocked')
      };
    })();
  `);
  console.log('Unlock info:', info);
  await new Promise(r => setTimeout(r, 1200));

  const img = await win.webContents.capturePage();
  const artifactDir = path.resolve('C:/Users/PC/.gemini/antigravity/brain/71c18a57-7ef6-4922-a67e-da7aabbd455d');
  fs.writeFileSync(path.join(artifactDir, 'screen_9090_direct.png'), img.toPNG());
  console.log('Saved screen_9090_direct.png');
  app.exit(0);
});
