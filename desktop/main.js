// BRASA — versão de PC (janela própria, abre em tela cheia; F11 alterna)
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');
// AppImage no Linux: algumas distros (ex.: Ubuntu 24.04) bloqueiam o sandbox do Chromium dentro de AppImage
if (process.platform === 'linux') app.commandLine.appendSwitch('no-sandbox');
function create() {
  const win = new BrowserWindow({
    width: 1280, height: 960, minWidth: 640, minHeight: 480, backgroundColor: '#000000', title: 'BRASA', fullscreen: true,
    icon: path.join(__dirname, 'game/icons/icon-256.png'), autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, backgroundThrottling: false },
  });
  Menu.setApplicationMenu(null);
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.loadFile(path.join(__dirname, 'game/index.html'));
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
