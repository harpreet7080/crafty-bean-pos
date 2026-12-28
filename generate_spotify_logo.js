const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 512,
    height: 512,
    show: false,
    transparent: true,
    frame: false,
    webPreferences: { offscreen: true }
  });

  const svg = `<!DOCTYPE html>
<html>
<head>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { background: transparent; width: 512px; height: 512px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
  svg { width: 512px; height: 512px; display: block; }
</style>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 168 168" width="512" height="512">
  <path fill="#1ED760" d="M83.996.277C37.747.277.253 37.77.253 84.019c0 46.251 37.494 83.741 83.743 83.741 46.254 0 83.744-37.49 83.744-83.741 0-46.246-37.49-83.739-83.744-83.739z"/>
  <path fill="#000000" d="M126.862 121.284c-1.558 2.554-4.887 3.364-7.441 1.806-20.384-12.454-46.046-15.275-76.26-8.368-2.924.667-5.83-1.156-6.497-4.08-.667-2.923 1.156-5.83 4.08-6.497 33.076-7.562 61.439-4.331 84.312 9.698 2.554 1.558 3.364 4.887 1.806 7.441zm10.748-23.906c-1.959 3.187-6.136 4.195-9.323 2.236-23.33-14.341-58.895-18.491-86.486-10.117-3.606 1.094-7.411-.967-8.505-4.573-1.094-3.606.967-7.411 4.573-8.505 31.517-9.563 70.669-4.945 97.505 11.579 3.187 1.959 4.195 6.136 2.236 9.323zm1.03-24.898c-27.973-16.611-74.19-18.145-100.865-10.05-4.288 1.301-8.819-1.127-10.12-5.415-1.301-4.288 1.127-8.819 5.415-10.12 30.638-9.299 81.657-7.525 113.882 11.602 3.86 2.29 5.12 7.28 2.83 11.14-2.29 3.86-7.28 5.12-11.14 2.83z"/>
</svg>
</body>
</html>`;

  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(svg));
  await new Promise(r => setTimeout(r, 500));

  const img = await win.webContents.capturePage({ x: 0, y: 0, width: 512, height: 512 });
  const pngBuf = img.toPNG();

  fs.writeFileSync(path.join(__dirname, 'logo.png'), pngBuf);
  fs.writeFileSync(path.join(__dirname, 'icon.png'), pngBuf);
  console.log('Saved logo.png and icon.png (512x512) successfully! Bytes:', pngBuf.length);

  app.exit(0);
});
