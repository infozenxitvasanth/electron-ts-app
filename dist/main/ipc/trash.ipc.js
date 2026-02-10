"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTrashIpc = registerTrashIpc;
const electron_1 = require("electron");
const trash_repo_1 = require("../repositories/trash.repo");
const party_repo_1 = require("../repositories/party.repo");
const item_repo_1 = require("../repositories/item.repo");
const statement_repo_1 = require("../repositories/statement.repo");
const payment_repo_1 = require("../repositories/payment.repo");
const stock_repo_1 = require("../repositories/stock.repo");
function registerTrashIpc() {
    electron_1.ipcMain.handle('trash:getAll', async (_e, filter) => {
        try {
            const data = await trash_repo_1.trashRepo.getAll(filter);
            return { success: true, data };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('trash:restore', async (_e, entityType, id) => {
        try {
            switch (entityType) {
                case 'Party':
                    await party_repo_1.partyRepo.restore(id);
                    break;
                case 'ItemMaster':
                    await item_repo_1.itemRepo.restore(id);
                    break;
                case 'Statement':
                    await statement_repo_1.statementRepo.restore(id);
                    await stock_repo_1.stockRepo.restoreByStatement(id);
                    break;
                case 'Payment':
                    await payment_repo_1.paymentRepo.restore(id);
                    break;
            }
            return { success: true };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('trash:permanentDelete', async (_e, entityType, id) => {
        try {
            switch (entityType) {
                case 'Party':
                    await party_repo_1.partyRepo.permanentDelete(id);
                    break;
                case 'ItemMaster':
                    await item_repo_1.itemRepo.permanentDelete(id);
                    break;
                case 'Statement':
                    await statement_repo_1.statementRepo.permanentDelete(id);
                    break;
                case 'Payment':
                    await payment_repo_1.paymentRepo.permanentDelete(id);
                    break;
            }
            return { success: true };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
}
