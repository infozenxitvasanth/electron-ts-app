import { ipcMain } from 'electron';
import { statementRepo } from '../repositories/statement.repo';
import { stockRepo } from '../repositories/stock.repo';
import { getPool, sql } from '../db/connection';
import { IpcResult } from '../models';

export function registerStatementIpc(): void {
  ipcMain.handle('statement:getAll', async (_e, type?: string, filters?: any) => {
    try {
      const f = { ...filters, statementType: type || filters?.statementType };
      const data = await statementRepo.getAll(f);
      return { success: true, data } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('statement:getById', async (_e, id: number) => {
    try {
      const data = await statementRepo.getById(id);
      return { success: true, data } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('statement:create', async (_e, data: any) => {
    try {
      const pool = await getPool();
      const transaction = new sql.Transaction(pool);
      await transaction.begin();

      try {
        const stmt = await statementRepo.create(data, transaction);
        const items = await statementRepo.insertItems(stmt.StatementID, data.Items || [], transaction);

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

        await statementRepo.updateTotals(stmt.StatementID, {
          Subtotal: subtotal,
          DiscountAmount: discountAmount,
          TaxAmount1: taxAmount1,
          TaxAmount2: taxAmount2,
          TaxAmount3: taxAmount3,
          GrandTotal: grandTotal,
        } as any, transaction);

        // Stock entries for invoices and purchase records
        if (data.StatementType === 'Invoice' || data.StatementType === 'PurchaseRecord') {
          const stockType = data.StatementType === 'Invoice' ? 'OUT' : 'IN';
          for (const item of items) {
            if (item.ItemMasterID) {
              await stockRepo.addEntry(item.ItemMasterID, stmt.StatementID, stockType as any, item.Quantity, data.DocDate, transaction);
            }
          }
        }

        await transaction.commit();
        return { success: true, data: { ...stmt, Subtotal: subtotal, GrandTotal: grandTotal } } as IpcResult<any>;
      } catch (err) {
        await transaction.rollback();
        throw err;
      }
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('statement:update', async (_e, id: number, data: any) => {
    try {
      const pool = await getPool();
      const transaction = new sql.Transaction(pool);
      await transaction.begin();

      try {
        // Delete old items and stock entries
        await statementRepo.deleteItems(id, transaction);
        await stockRepo.deleteByStatement(id, transaction);

        // Re-insert items
        const items = await statementRepo.insertItems(id, data.Items || [], transaction);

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

        await statementRepo.updateTotals(id, {
          Subtotal: subtotal,
          DiscountAmount: discountAmount,
          TaxAmount1: taxAmount1,
          TaxAmount2: taxAmount2,
          TaxAmount3: taxAmount3,
          GrandTotal: grandTotal,
        } as any, transaction);

        // Stock entries
        const existing = await statementRepo.getById(id);
        const stmtType = data.StatementType || existing?.StatementType;
        if (stmtType === 'Invoice' || stmtType === 'PurchaseRecord') {
          const stockType = stmtType === 'Invoice' ? 'OUT' : 'IN';
          for (const item of items) {
            if (item.ItemMasterID) {
              await stockRepo.addEntry(item.ItemMasterID, id, stockType as any, item.Quantity, data.DocDate || new Date(), transaction);
            }
          }
        }

        await transaction.commit();
        return { success: true } as IpcResult<any>;
      } catch (err) {
        await transaction.rollback();
        throw err;
      }
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('statement:delete', async (_e, id: number) => {
    try {
      await statementRepo.softDelete(id);
      await stockRepo.softDeleteByStatement(id);
      return { success: true } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('statement:getNextNumber', async (_e, type: string) => {
    try {
      const data = await statementRepo.getNextNumber(type);
      return { success: true, data } as IpcResult<string>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<string>;
    }
  });
}
