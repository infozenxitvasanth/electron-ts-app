import { getPool, sql } from '../db/connection';
import { StockLedger, StockTransactionType } from '../models';

export class StockRepo {
  async addEntry(itemMasterID: number, statementID: number, type: StockTransactionType, quantity: number, date: Date, transaction?: any): Promise<void> {
    const pool = await getPool();
    const request = transaction ? new sql.Request(transaction) : pool.request();
    await request
      .input('ItemMasterID', sql.Int, itemMasterID)
      .input('StatementID', sql.Int, statementID)
      .input('TransactionType', sql.NVarChar, type)
      .input('Quantity', sql.Decimal(18, 3), quantity)
      .input('TransactionDate', sql.DateTime, date)
      .query(`INSERT INTO StockLedger (ItemMasterID, StatementID, TransactionType, Quantity, TransactionDate)
        VALUES (@ItemMasterID, @StatementID, @TransactionType, @Quantity, @TransactionDate)`);
  }

  async softDeleteByStatement(statementId: number, transaction?: any): Promise<void> {
    const pool = await getPool();
    const request = transaction ? new sql.Request(transaction) : pool.request();
    await request
      .input('statementId', sql.Int, statementId)
      .query('UPDATE StockLedger SET IsDeleted = 1, DeletedDate = GETDATE() WHERE StatementID = @statementId');
  }

  async restoreByStatement(statementId: number, transaction?: any): Promise<void> {
    const pool = await getPool();
    const request = transaction ? new sql.Request(transaction) : pool.request();
    await request
      .input('statementId', sql.Int, statementId)
      .query('UPDATE StockLedger SET IsDeleted = 0, DeletedDate = NULL, DeletedBy = NULL WHERE StatementID = @statementId');
  }

  async deleteByStatement(statementId: number, transaction?: any): Promise<void> {
    const pool = await getPool();
    const request = transaction ? new sql.Request(transaction) : pool.request();
    await request
      .input('statementId', sql.Int, statementId)
      .query('DELETE FROM StockLedger WHERE StatementID = @statementId');
  }

  async getStock(itemMasterID: number): Promise<number> {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, itemMasterID)
      .query(`SELECT ISNULL(SUM(CASE WHEN TransactionType = 'IN' THEN Quantity ELSE -Quantity END), 0) AS Stock
        FROM StockLedger WHERE ItemMasterID = @id AND IsDeleted = 0`);
    return result.recordset[0]?.Stock || 0;
  }
}

export const stockRepo = new StockRepo();
