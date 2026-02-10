"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerPaymentIpc = registerPaymentIpc;
const electron_1 = require("electron");
const payment_repo_1 = require("../repositories/payment.repo");
const statement_repo_1 = require("../repositories/statement.repo");
function registerPaymentIpc() {
    electron_1.ipcMain.handle('payment:getByStatement', async (_e, stmtId) => {
        try {
            const data = await payment_repo_1.paymentRepo.getByStatement(stmtId);
            return { success: true, data };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('payment:create', async (_e, data) => {
        try {
            const result = await payment_repo_1.paymentRepo.create(data);
            // Update statement status based on balance
            const balance = await payment_repo_1.paymentRepo.getBalance(data.StatementID);
            const status = balance.balance <= 0 ? 'Paid' : 'Partially Paid';
            await statement_repo_1.statementRepo.updateStatus(data.StatementID, status);
            return { success: true, data: result };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('payment:update', async (_e, id, data) => {
        try {
            const result = await payment_repo_1.paymentRepo.update(id, data);
            if (result && data.StatementID) {
                const balance = await payment_repo_1.paymentRepo.getBalance(data.StatementID);
                const status = balance.balance <= 0 ? 'Paid' : 'Partially Paid';
                await statement_repo_1.statementRepo.updateStatus(data.StatementID, status);
            }
            return { success: true, data: result };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('payment:delete', async (_e, id) => {
        try {
            await payment_repo_1.paymentRepo.softDelete(id);
            return { success: true };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('payment:getBalance', async (_e, stmtId) => {
        try {
            const data = await payment_repo_1.paymentRepo.getBalance(stmtId);
            return { success: true, data };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
}
