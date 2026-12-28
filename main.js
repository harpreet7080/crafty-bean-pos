const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

const { startServer } = require('./server');

// Crucial: Set unique Windows AppUserModelID so Windows taskbar never shows the default Electron atom icon
const APP_ID = 'Video.App';
app.setAppUserModelId(APP_ID);

let mainWindow = null;

function createWindow(port = 3000) {
    const icoPath = path.join(__dirname, 'icon.ico');
    const pngPath = path.join(__dirname, 'icon.png');

    mainWindow = new BrowserWindow({
        width: 1440,
        height: 900,
        minWidth: 1024,
        minHeight: 700,
        title: "Video",
        backgroundColor: '#ffffff',
        icon: icoPath,
        autoHideMenuBar: true,
        fullscreen: true, // Default open in Full Screen!
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: false,
            preload: path.join(__dirname, 'preload.js')
        }
    });

    // Explicitly set window icon for Windows taskbar and title
    try {
        mainWindow.setIcon(icoPath);
    } catch (e) {
        try { mainWindow.setIcon(pngPath); } catch (_) {}
    }

    // Remove default electron menus
    mainWindow.setMenuBarVisibility(false);

    // Load local POS interface via embedded server for full REST API support, with offline disk fallback
    if (port) {
        mainWindow.loadURL(`http://127.0.0.1:${port}`);
        mainWindow.webContents.on('did-fail-load', () => {
            console.warn('Localhost load failed, falling back to local disk index.html');
            mainWindow.loadFile(path.join(__dirname, 'index.html'));
        });
    } else {
        mainWindow.loadFile(path.join(__dirname, 'index.html'));
    }

    // Open by default in full screen
    mainWindow.setFullScreen(true);

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// Window Control IPC listeners
ipcMain.on('window-minimize', () => {
    if (mainWindow) {
        mainWindow.minimize();
    }
});

ipcMain.on('window-toggle-maximize', () => {
    if (mainWindow) {
        if (mainWindow.isFullScreen()) {
            mainWindow.setFullScreen(false);
            mainWindow.maximize();
        } else {
            mainWindow.setFullScreen(true);
        }
    }
});

ipcMain.on('window-close', () => {
    if (mainWindow) {
        mainWindow.close();
    }
});

// Printing Handlers (Silent Print to Thermal / Windows Printers)
ipcMain.handle('get-printers', async (event) => {
    try {
        return await event.sender.getPrintersAsync();
    } catch (e) {
        return [];
    }
});

ipcMain.handle('silent-print', async (event, { html, options = {} }) => {
    try {
        const printWin = new BrowserWindow({
            show: false,
            width: 380,
            height: 800,
            webPreferences: {
                nodeIntegration: false,
                contextIsolation: true
            }
        });

        await printWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);

        return new Promise((resolve) => {
            const printOptions = {
                silent: options.silent !== false,
                printBackground: true,
                margins: { marginType: 'none' }
            };
            if (options.deviceName && options.deviceName.trim()) {
                printOptions.deviceName = options.deviceName.trim();
            }

            printWin.webContents.print(printOptions, (success, failureReason) => {
                try { printWin.close(); } catch (_) {}
                resolve({ success, failureReason });
            });
        });
    } catch (err) {
        return { success: false, failureReason: err.message };
    }
});

// Single instance lock (ensures only one POS workstation window runs at a time)
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
    app.quit();
} else {
    app.on('second-instance', () => {
        if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
        }
    });

    app.whenReady().then(async () => {
        let port = null;
        try {
            port = await startServer(3101);
        } catch (err) {
            console.warn('Embedded server startup notice:', err);
        }
        createWindow(port);
    });
}

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
