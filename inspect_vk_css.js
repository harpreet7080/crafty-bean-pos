const { app, BrowserWindow } = require('electron');
const path = require('path');

app.disableHardwareAcceleration();

app.whenReady().then(async () => {
    const win = new BrowserWindow({
        width: 1400,
        height: 800,
        show: false
    });

    await win.loadFile(path.join(__dirname, 'index.html'));
    await win.webContents.executeJavaScript(`verifyAndUnlock('9090');`);
    await new Promise(r => setTimeout(r, 400));

    const styles = await win.webContents.executeJavaScript(`
        (() => {
            const searchInput = document.getElementById('input-item-search');
            window.openVirtualKeyboard(searchInput);

            const row = document.querySelector('.vk-row');
            const key = document.querySelector('.vk-key');
            const qwerty = document.querySelector('.vk-qwerty-layout');

            return {
                qwertyDisplay: qwerty ? window.getComputedStyle(qwerty).display : 'no qwerty',
                rowDisplay: row ? window.getComputedStyle(row).display : 'no row',
                rowGap: row ? window.getComputedStyle(row).gap : 'no row',
                keyWidth: key ? key.getBoundingClientRect().width : 0,
                keyHeight: key ? key.getBoundingClientRect().height : 0,
                keyMargin: key ? window.getComputedStyle(key).margin : '',
                keyBorder: key ? window.getComputedStyle(key).border : '',
                keyRadius: key ? window.getComputedStyle(key).borderRadius : '',
                keyBg: key ? window.getComputedStyle(key).backgroundColor : ''
            };
        })()
    `);

    console.log('VK Computed Styles:', JSON.stringify(styles, null, 2));
    app.quit();
});
