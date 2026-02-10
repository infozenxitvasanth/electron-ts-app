"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerStatementIpc = registerStatementIpc;
const electron_1 = require("electron");
const statement_repo_1 = require("../repositories/statement.repo");
const stock_repo_1 = require("../repositories/stock.repo");
const connection_1 = require("../db/connection");
function registerStatementIpc() {
    electron_1.ipcMain.handle('statement:getAll', async (_e, type, filters) => {
        try {
            const f = { ...filters, statementType: type || filters?.statementType };
            const data = await statement_repo_1.statementRepo.getAll(f);
            return { success: true, data };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('statement:getById', async (_e, id) => {
        try {
            const data = await statement_repo_1.statementRepo.getById(id);
            return { success: true, data };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('statement:create', async (_e, data) => {
        try {
            const pool = await (0, connection_1.getPool)();
            const transaction = new connection_1.sql.Transaction(pool);
            await transaction.begin();
            try {
                const stmt = await statement_repo_1.statementRepo.create(data, transaction);
                const items = await statement_repo_1.statementRepo.insertItems(stmt.StatementID, data.Items || [], transaction);
                // Calculate totals
                let subtotal = 0;
                for (const item of items) {
                    subtotal += item.LineTotal;
                }
                let discountAmount = 0;
                if (data.DiscountMode === 'AFTER_SUBTOTAL' && data.DiscountValue) {
                    discountAmount = data.DiscountType === 'PERCENTAGE'
                        ? subtotal * data.DiscountValue / 100
                        : data.DiscountValue;
                }
                const afterDiscount = subtotal - discountAmount;
                let taxAmount1 = 0, taxAmount2 = 0, taxAmount3 = 0;
                if (data.TaxMode === 'AFTER_SUBTOTAL') {
                    taxAmount1 = data.TaxType1 === 'PERCENTAGE' ? afterDiscount * (data.TaxRate1 || 0) / 100 : (data.TaxRate1 || 0);
                    taxAmount2 = data.TaxType2 === 'PERCENTAGE' ? afterDiscount * (data.TaxRate2 || 0) / 100 : (data.TaxRate2 || 0);
                    taxAmount3 = data.TaxType3 === 'PERCENTAGE' ? afterDiscount * (data.TaxRate3 || 0) / 100 : (data.TaxRate3 || 0);
                }
                const grandTotal = afterDiscount + taxAmount1 + taxAmount2 + taxAmount3 + (data.ShippingAmount || 0) + (data.RoundOff || 0);
                await statement_repo_1.statementRepo.updateTotals(stmt.StatementID, {
                    Subtotal: subtotal,
                    DiscountAmount: discountAmount,
                    TaxAmount1: taxAmount1,
                    TaxAmount2: taxAmount2,
                    TaxAmount3: taxAmount3,
                    GrandTotal: grandTotal,
                }, transaction);
                // Stock entries for invoices and purchase records
                if (data.StatementType === 'Invoice' || data.StatementType === 'PurchaseRecord') {
                    const stockType = data.StatementType === 'Invoice' ? 'OUT' : 'IN';
                    for (const item of items) {
                        if (item.ItemMasterID) {
                            await stock_repo_1.stockRepo.addEntry(item.ItemMasterID, stmt.StatementID, stockType, item.Quantity, data.DocDate, transaction);
                        }
                    }
                }
                await transaction.commit();
                return { success: true, data: { ...stmt, Subtotal: subtotal, GrandTotal: grandTotal } };
            }
            catch (err) {
                await transaction.rollback();
                throw err;
            }
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('statement:update', async (_e, id, data) => {
        try {
            const pool = await (0, connection_1.getPool)();
            const transaction = new connection_1.sql.Transaction(pool);
            await transaction.begin();
            try {
                // Delete old items and stock entries
                await statement_repo_1.statementRepo.deleteItems(id, transaction);
                await stock_repo_1.stockRepo.deleteByStatement(id, transaction);
                // Re-insert items
                const items = await statement_repo_1.statementRepo.insertItems(id, data.Items || [], transaction);
                // Recalculate totals
                let subtotal = 0;
                for (const item of items) {
                    subtotal += item.LineTotal;
                }
                let discountAmount = 0;
                if (data.DiscountMode === 'AFTER_SUBTOTAL' && data.DiscountValue) {
                    discountAmount = data.DiscountType === 'PERCENTAGE'
                        ? subtotal * data.DiscountValue / 100
                        : data.DiscountValue;
                }
                const afterDiscount = subtotal - discountAmount;
                let taxAmount1 = 0, taxAmount2 = 0, taxAmount3 = 0;
                if (data.TaxMode === 'AFTER_SUBTOTAL') {
                    taxAmount1 = data.TaxType1 === 'PERCENTAGE' ? afterDiscount * (data.TaxRate1 || 0) / 100 : (data.TaxRate1 || 0);
                    taxAmount2 = data.TaxType2 === 'PERCENTAGE' ? afterDiscount * (data.TaxRate2 || 0) / 100 : (data.TaxRate2 || 0);
                    taxAmount3 = data.TaxType3 === 'PERCENTAGE' ? afterDiscount * (data.TaxRate3 || 0) / 100 : (data.TaxRate3 || 0);
                }
                const grandTotal = afterDiscount + taxAmount1 + taxAmount2 + taxAmount3 + (data.ShippingAmount || 0) + (data.RoundOff || 0);
                await statement_repo_1.statementRepo.updateTotals(id, {
                    Subtotal: subtotal,
                    DiscountAmount: discountAmount,
                    TaxAmount1: taxAmount1,
                    TaxAmount2: taxAmount2,
                    TaxAmount3: taxAmount3,
                    GrandTotal: grandTotal,
                }, transaction);
                // Stock entries
                const existing = await statement_repo_1.statementRepo.getById(id);
                const stmtType = data.StatementType || existing?.StatementType;
                if (stmtType === 'Invoice' || stmtType === 'PurchaseRecord') {
                    const stockType = stmtType === 'Invoice' ? 'OUT' : 'IN';
                    for (const item of items) {
                        if (item.ItemMasterID) {
                            await stock_repo_1.stockRepo.addEntry(item.ItemMasterID, id, stockType, item.Quantity, data.DocDate || new Date(), transaction);
                        }
                    }
                }
                await transaction.commit();
                return { success: true };
            }
            catch (err) {
                await transaction.rollback();
                throw err;
            }
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('statement:delete', async (_e, id) => {
        try {
            await statement_repo_1.statementRepo.softDelete(id);
            await stock_repo_1.stockRepo.softDeleteByStatement(id);
            return { success: true };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
    electron_1.ipcMain.handle('statement:getNextNumber', async (_e, type) => {
        try {
            const data = await statement_repo_1.statementRepo.getNextNumber(type);
            return { success: true, data };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    });
}
