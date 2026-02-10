"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerPartyIpc = registerPartyIpc;
const electron_1 = require("electron");
const party_repo_1 = require("../repositories/party.repo");
function registerPartyIpc() {
    electron_1.ipcMain.handle('party:getAll', async (_e, type, filters) => {
        try {
            const f = { ...filters, partyType: type || filters?.partyType };
            const data = await party_repo_1.partyRepo.getAll(f);
            return { success: true, data };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('party:getById', async (_e, id) => {
        try {
            const data = await party_repo_1.partyRepo.getById(id);
            return { success: true, data };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('party:create', async (_e, data) => {
        try {
            const result = await party_repo_1.partyRepo.create(data);
            return { success: true, data: result };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('party:update', async (_e, id, data) => {
        try {
            const result = await party_repo_1.partyRepo.update(id, data);
            return { success: true, data: result };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('party:delete', async (_e, id) => {
        try {
            await party_repo_1.partyRepo.softDelete(id);
            return { success: true };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
}
