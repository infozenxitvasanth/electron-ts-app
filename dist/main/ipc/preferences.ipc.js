"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerPreferencesIpc = registerPreferencesIpc;
const electron_1 = require("electron");
const preferences_repo_1 = require("../repositories/preferences.repo");
function registerPreferencesIpc() {
    electron_1.ipcMain.handle('preferences:get', async () => {
        try {
            const data = await preferences_repo_1.preferencesRepo.get();
            return { success: true, data };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('preferences:update', async (_e, data) => {
        try {
            const result = await preferences_repo_1.preferencesRepo.update(data);
            return { success: true, data: result };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
}
