// DANVERSE-SYSTEM — Electron Main Process (Sprint 4 — Security hardened)

const { app, BrowserWindow, shell, nativeTheme, session } = require('electron')
const path = require('path')
const isDev = process.env.NODE_ENV !== 'production'

nativeTheme.themeSource = 'dark'

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#060810',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,          // MUST be true — renderer cannot access Node
      nodeIntegration: false,          // MUST be false — renderer has no Node access
      sandbox: true,                   // Enable Chromium renderer sandbox
      webSecurity: true,               // Enforce same-origin policy
      allowRunningInsecureContent: false,
    },
    show: false,
    icon: path.join(__dirname, '../public/favicon.svg'),
  })

  // Apply Content Security Policy via response headers
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'self'; " +
          "script-src 'self'; " +
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
          "font-src 'self' https://fonts.gstatic.com; " +
          "img-src 'self' data: blob:; " +
          "connect-src 'self';"
        ],
      },
    })
  })

  // Graceful show on ready
  win.once('ready-to-show', () => {
    win.show()
  })

  // Open external links in system browser, not Electron
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (isDev) {
    win.loadURL('http://localhost:5173')
    win.webContents.openDevTools({ mode: 'detach' })
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
