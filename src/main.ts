import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import { registerAllIpc } from './main/ipc';
import { isDbConnected, getPool } from './main/db/connection';

// Suppress error popups - log silently instead
process.on('uncaughtException', (err) => {
  console.error('[Main] Uncaught exception:', err.message);
});
process.on('unhandledRejection', (reason: any) => {
  console.warn('[Main] Unhandled rejection:', reason?.message || reason);
});

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile(path.join(__dirname, '..', 'index.html'));
}

app.whenReady().then(() => {
  registerAllIpc();

  // DB status check - no popup, just returns status
  ipcMain.handle('db:status', async () => {
    return { connected: isDbConnected() };
  });

  // Try connecting to DB silently - no error popup
  ipcMain.handle('db:connect', async () => {
    try {
      await getPool();
      return { success: true, connected: true };
    } catch (err: any) {
      return { success: false, connected: false, error: err.message };
    }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
