const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    minimize: () => ipcRenderer.send('window-minimize'),
    toggleFullscreen: () => ipcRenderer.send('window-toggle-maximize'),
    close: () => ipcRenderer.send('window-close'),
    print: (html, options) => ipcRenderer.invoke('silent-print', { html, options }),
    getPrinters: () => ipcRenderer.invoke('get-printers')
});
