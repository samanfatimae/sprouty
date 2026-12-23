// Windows desktop shell: serves the Vite build from dist/ in a single window.
import { app, BrowserWindow, net, protocol, shell } from 'electron';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');

// A real origin instead of file://, so ES modules, fetch and saved games behave as on the web.
// Saves are stored per origin: changing the scheme or host would lose players' progress.
const ORIGIN = 'app://sprouty';
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }
]);

function serveDist(request) {
  const { pathname } = new URL(request.url);
  const file = path.join(DIST, decodeURIComponent(pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(DIST + path.sep)) return new Response('Forbidden', { status: 403 });
  return net.fetch(pathToFileURL(file).toString()).catch(() => new Response('Not found', { status: 404 }));
}

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 800,
    minHeight: 450,
    backgroundColor: '#4d97b8',
    autoHideMenuBar: true,
    show: false
  });
  win.removeMenu();
  win.once('ready-to-show', () => {
    win.maximize();
    win.show();
  });
  win.on('closed', () => (win = null));

  // The game never leaves its own page; any outside link opens in the browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(`${ORIGIN}/`)) event.preventDefault();
  });

  win.loadURL(`${ORIGIN}/`);
}

// Two windows would overwrite each other's save
if (app.requestSingleInstanceLock()) {
  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    protocol.handle('app', serveDist);
    createWindow();
  });
} else {
  app.quit();
}
