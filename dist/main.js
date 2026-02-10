"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path_1 = __importDefault(require("path"));
const ipc_1 = require("./main/ipc");
const connection_1 = require("./main/db/connection");
// Suppress error popups - log silently instead
process.on('uncaughtException', (err) => {
    console.error('[Main] Uncaught exception:', err.message);
});
process.on('unhandledRejection', (reason) => {
    console.warn('[Main] Unhandled rejection:', reason?.message || reason);
});
function createWindow() {
    const win = new electron_1.BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 900,
        minHeight: 600,
        webPreferences: {
            preload: path_1.default.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    win.loadFile(path_1.default.join(__dirname, '..', 'index.html'));
}
electron_1.app.whenReady().then(() => {
    (0, ipc_1.registerAllIpc)();
    // DB status check - no popup, just returns status
    electron_1.ipcMain.handle('db:status', async () => {
        return { connected: (0, connection_1.isDbConnected)() };
    });
    // Try connecting to DB silently - no error popup
    electron_1.ipcMain.handle('db:connect', async () => {
        try {
            await (0, connection_1.getPool)();
            return { success: true, connected: true };
        }
        catch (err) {
            return { success: false, connected: false, error: err.message };
        }
    });
    createWindow();
    electron_1.app.on('activate', () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
    }
});
