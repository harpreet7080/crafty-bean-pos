const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

app.whenReady().then(async () => {
    const win = new BrowserWindow({
        width: 400,
        height: 600,
        show: false,
        webPreferences: {
            offscreen: true
        }
    });

    const kotHtml = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #f0f0f0;
    padding: 20px;
    font-family: Arial, "Helvetica Neue", Helvetica, sans-serif;
    display: flex;
    justify-content: center;
  }
  .kot-ticket {
    background: #ffffff;
    width: 270px;
    padding: 12px 14px;
    color: #000000;
    box-shadow: 0 1px 3px rgba(0,0,0,0.15);
  }
  .kot-header {
    text-align: center;
    line-height: 1.25;
    margin-bottom: 8px;
  }
  .kot-date-time {
    font-size: 13.5px;
    font-weight: 400;
    letter-spacing: 0.2px;
    margin-bottom: 3px;
  }
  .kot-num {
    font-size: 14.5px;
    font-weight: 400;
    margin-bottom: 2px;
  }
  .kot-type {
    font-size: 16px;
    font-weight: 700;
    margin-bottom: 1px;
  }
  .kot-table {
    font-size: 16px;
    font-weight: 700;
  }
  .kot-divider {
    border-top: 1.2px dashed #000000;
    margin: 8px 0 6px 0;
  }
  .kot-table-content {
    width: 100%;
    border-collapse: collapse;
  }
  .kot-th {
    font-size: 13.5px;
    font-weight: 400;
    color: #000000;
    vertical-align: bottom;
    padding-bottom: 6px;
  }
  .kot-td {
    vertical-align: top;
    padding: 3px 0;
    line-height: 1.25;
  }
  .kot-item-name {
    font-size: 14px;
    font-weight: 700;
    color: #000000;
    word-break: break-word;
  }
  .kot-note {
    font-size: 13.5px;
    font-weight: 400;
    color: #000000;
  }
  .kot-qty {
    font-size: 14px;
    font-weight: 400;
    color: #000000;
  }
</style>
</head>
<body>
  <div class="kot-ticket">
    <div class="kot-header">
      <div class="kot-date-time">07/11/26 12:25</div>
      <div class="kot-num">KOT - 3</div>
      <div class="kot-type">Dine In</div>
      <div class="kot-table">Table No: 1</div>
    </div>
    <div class="kot-divider"></div>
    <table class="kot-table-content">
      <thead>
        <tr>
          <th class="kot-th" style="text-align: left; width: 56%;">Item</th>
          <th class="kot-th" style="text-align: left; width: 28%; line-height: 1.15;">Special<br>Note</th>
          <th class="kot-th" style="text-align: right; width: 16%;">Qty.</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="kot-td" style="width: 56%;">
            <div class="kot-item-name">Mexican Sandwich</div>
          </td>
          <td class="kot-td" style="text-align: left; width: 28%;">
            <span class="kot-note">--</span>
          </td>
          <td class="kot-td" style="text-align: right; width: 16%;">
            <span class="kot-qty">2</span>
          </td>
        </tr>
        <tr>
          <td class="kot-td" style="width: 56%;">
            <div class="kot-item-name">Paneer Tikka Sandwich</div>
          </td>
          <td class="kot-td" style="text-align: left; width: 28%;">
            <span class="kot-note">--</span>
          </td>
          <td class="kot-td" style="text-align: right; width: 16%;">
            <span class="kot-qty">2</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</body>
</html>
    `;

    await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(kotHtml)}`);
    await new Promise(r => setTimeout(r, 600));
    const image = await win.webContents.capturePage();
    fs.writeFileSync('C:/Users/PC/.gemini/antigravity/scratch/crafty-bean-pos/kot_comparison.png', image.toPNG());
    console.log('kot_comparison.png saved successfully');
    app.quit();
});
