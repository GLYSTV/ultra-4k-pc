const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mpv = null;
const cerrarMpv = () => { if (mpv) { mpv.kill(); mpv = null; } };

ipcMain.handle('mpv', (e, url, titulo) => {
  if (typeof url !== 'string' || !/^(https?|rtmp|rtsp):\/\//i.test(url)) return false;
  cerrarMpv();
  const base = app.isPackaged ? process.resourcesPath : __dirname;
  const p = spawn(path.join(base, 'mpv', 'mpv.exe'), [
    '--fs', '--force-window=immediate', '--hwdec=auto-safe',
    '--user-agent=ULTRA4K/1.0 (Windows)', '--title=' + String(titulo || 'ULTRA4K'), '--', url
  ], { stdio: 'ignore' });
  mpv = p;
  p.on('exit', () => { if (mpv === p) mpv = null; });
  return new Promise((ok) => { p.once('spawn', () => ok(true)); p.once('error', () => ok(false)); });
});
ipcMain.handle('mpv-cerrar', cerrarMpv);
app.on('will-quit', cerrarMpv);

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

function crear() {
  const win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 960, minHeight: 540,
    backgroundColor: '#070b05', title: 'ULTRA4K',
    icon: path.join(__dirname, 'icon.png'),
    // webSecurity desactivado: los servidores IPTV no permiten CORS
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: false }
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
