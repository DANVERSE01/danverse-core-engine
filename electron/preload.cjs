// DANVERSE-SYSTEM — Electron Preload
// Minimal context bridge — app is fully browser-based, no node access needed

const { contextBridge } = require('electron')

contextBridge.exposeInMainWorld('danverse', {
  platform: process.platform,
  version: process.env.npm_package_version ?? '1.1.0',
})
