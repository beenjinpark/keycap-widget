const { app, BrowserWindow, screen } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const devServerUrl = process.env.VITE_DEV_SERVER_URL || 'http://localhost:5173';
const isDev = !app.isPackaged && Boolean(process.env.VITE_DEV_SERVER_URL);

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  const win = new BrowserWindow({
    width: 540,
    height: 370,
    x: Math.round((width - 540) / 2),
    y: Math.round((height - 370) / 2),
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    hasShadow: false,
    resizable: false,
    fullscreenable: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: false,
    },
  });
  win.setBackgroundColor('#00000000');

  win.webContents.on(
    'did-fail-load',
    (_event, errorCode, errorDescription, validatedURL) => {
      console.error(
        `Failed to load URL: ${validatedURL} (${errorCode}) ${errorDescription}`,
      );
      win.loadURL(
        'data:text/html;charset=utf-8,' +
          encodeURIComponent(
            '<!doctype html><html><head><style>html,body{width:100%;height:100%;margin:0;background:transparent;}</style></head><body></body></html>',
          ),
      );
    },
  );

  if (isDev) {
    win.loadURL(devServerUrl);
  } else {
    const primaryIndexPath = path.join(__dirname, '..', 'dist', 'index.html');
    const fallbackIndexPath = path.join(app.getAppPath(), 'dist', 'index.html');
    const indexPath = fs.existsSync(primaryIndexPath)
      ? primaryIndexPath
      : fallbackIndexPath;

    win.loadFile(indexPath);
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
