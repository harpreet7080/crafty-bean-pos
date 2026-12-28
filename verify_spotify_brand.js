const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1366, height: 768, show: false });
  const targetUrl = process.argv[2] || 'https://video-pos.vercel.app';
  console.log('Loading URL:', targetUrl);
  
  await win.loadURL(targetUrl);
  await new Promise(r => setTimeout(r, 2500));

  // Check title before unlock
  const titleBefore = await win.webContents.executeJavaScript('document.title');
  console.log('Document title before unlock:', titleBefore);

  // Unlock with 9090
  const unlockResult = await win.webContents.executeJavaScript(`
    (() => {
      const trigger = document.getElementById('stealth-touch-trigger');
      if (trigger) trigger.click();
      const keypad = document.getElementById('stealth-touch-keypad');
      if (keypad) keypad.classList.remove('hidden');

      ['9','0','9','0'].forEach(d => {
        const btn = document.querySelector('#stealth-touch-keypad .st-key[data-num="' + d + '"]');
        if (btn) btn.click();
      });

      return {
        title: document.title,
        unlocked: document.getElementById('stealth-blank-screen')?.classList.contains('unlocked')
      };
    })();
  `);
  console.log('Unlock result:', unlockResult);

  await new Promise(r => setTimeout(r, 1500));

  // Deep inspection on page content
  const pageAudit = await win.webContents.executeJavaScript(`
    (() => {
      const brandLogo = document.querySelector('.brand-spotify-logo');
      const brandText = document.querySelector('.irepos-main')?.innerText;
      const outletTitle = document.getElementById('window-title-outlet')?.innerText;
      
      const fullBodyText = document.body.innerText;
      const posMatches = fullBodyText.match(/\\bpos\\b/gi) || [];
      const videoMatches = []; const matches = fullBodyText.matchAll(/\\bvideo\\b/gi); for (const m of matches) { videoMatches.push(fullBodyText.substring(Math.max(0, m.index - 20), Math.min(fullBodyText.length, m.index + 25))); }

      return {
        brandLogoPresent: !!brandLogo,
        brandText,
        outletTitle,
        posWordCount: posMatches.length,
        posMatches,
        videoWordCount: videoMatches.length,
        title: document.title
      };
    })();
  `);
  console.log('Page Audit:', JSON.stringify(pageAudit, null, 2));

  const img = await win.webContents.capturePage();
  const artifactDir = path.resolve('C:/Users/PC/.gemini/antigravity/brain/71c18a57-7ef6-4922-a67e-da7aabbd455d');
  const outPath = path.join(artifactDir, 'spotify_verified_screen.png');
  fs.writeFileSync(outPath, img.toPNG());
  console.log('Saved screenshot to:', outPath);

  app.exit(0);
});
