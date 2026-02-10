"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stockRepo = exports.StockRepo = void 0;
const connection_1 = require("../db/connection");
class StockRepo {
    async addEntry(itemMasterID, statementID, type, quantity, date, transaction) {
        const pool = await (0, connection_1.getPool)();
        const request = transaction ? new connection_1.sql.Request(transaction) : pool.request();
        await request
            .input('ItemMasterID', connection_1.sql.Int, itemMasterID)
            .input('StatementID', connection_1.sql.Int, statementID)
            .input('TransactionType', connection_1.sql.NVarChar, type)
            .input('Quantity', connection_1.sql.Decimal(18, 3), quantity)
            .input('TransactionDate', connection_1.sql.DateTime, date)
            .query(`INSERT INTO StockLedger (ItemMasterID, StatementID, TransactionType, Quantity, TransactionDate)
        VALUES (@ItemMasterID, @StatementID, @TransactionType, @Quantity, @TransactionDate)`);
    }
    async softDeleteByStatement(statementId, transaction) {
        const pool = await (0, connection_1.getPool)();
        const request = transaction ? new connection_1.sql.Request(transaction) : pool.request();
        await request
            .input('statementId', connection_1.sql.Int, statementId)
            .query('UPDATE StockLedger SET IsDeleted = 1, DeletedDate = GETDATE() WHERE StatementID = @statementId');
    }
    async restoreByStatement(statementId, transaction) {
        const pool = await (0, connection_1.getPool)();
        const request = transaction ? new connection_1.sql.Request(transaction) : pool.request();
        await request
            .input('statementId', connection_1.sql.Int, statementId)
            .query('UPDATE StockLedger SET IsDeleted = 0, DeletedDate = NULL, DeletedBy = NULL WHERE StatementID = @statementId');
    }
    async deleteByStatement(statementId, transaction) {
        const pool = await (0, connection_1.getPool)();
        const request = transaction ? new connection_1.sql.Request(transaction) : pool.request();
        await request
            .input('statementId', connection_1.sql.Int, statementId)
            .query('DELETE FROM StockLedger WHERE StatementID = @statementId');
    }
    async getStock(itemMasterID) {
        const pool = await (0, connection_1.getPool)();
        const result = await pool.request()
            .input('id', connection_1.sql.Int, itemMasterID)
            .query(`SELECT ISNULL(SUM(CASE WHEN TransactionType = 'IN' THEN Quantity ELSE -Quantity END), 0) AS Stock
        FROM StockLedger WHERE ItemMasterID = @id AND IsDeleted = 0`);
        return result.recordset[0]?.Stock || 0;
    }
}
exports.StockRepo = StockRepo;
exports.stockRepo = new StockRepo();
