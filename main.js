const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

function crear() {
  const win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 960, minHeight: 540,
    backgroundColor: '#070b05', title: 'ULTRA4K',
    icon: path.join(__dirname, 'icon.png'),
    // webSecurity desactivado: los servidores IPTV no permiten CORS
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: false }
  });
  Menu.setApplicationMenu(null);
  win.webContents.setUserAgent('ULTRA4K/1.0 (Windows)');
  win.webContents.on('before-input-event', (e, k) => {
    if (k.type === 'keyDown' && k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.loadFile('index.html');
  win.maximize();
}

app.whenReady().then(crear);
app.on('window-all-closed', () => app.quit());
