"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerItemIpc = registerItemIpc;
const electron_1 = require("electron");
const item_repo_1 = require("../repositories/item.repo");
function registerItemIpc() {
    electron_1.ipcMain.handle('item:getAll', async (_e, filters) => {
        try {
            const data = await item_repo_1.itemRepo.getAll(filters);
            return { success: true, data };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('item:getById', async (_e, id) => {
        try {
            const data = await item_repo_1.itemRepo.getById(id);
            return { success: true, data };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('item:create', async (_e, data) => {
        try {
            const result = await item_repo_1.itemRepo.create(data);
            return { success: true, data: result };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('item:update', async (_e, id, data) => {
        try {
            const result = await item_repo_1.itemRepo.update(id, data);
            return { success: true, data: result };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('item:delete', async (_e, id) => {
        try {
            await item_repo_1.itemRepo.softDelete(id);
            return { success: true };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('item:getStock', async (_e, id) => {
        try {
            const stock = await item_repo_1.itemRepo.getStock(id);
            return { success: true, data: stock };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
}
