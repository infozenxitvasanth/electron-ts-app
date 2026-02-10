import { ipcMain } from 'electron';
import { paymentRepo } from '../repositories/payment.repo';
import { statementRepo } from '../repositories/statement.repo';
import { IpcResult } from '../models';

export function registerPaymentIpc(): void {
  ipcMain.handle('payment:getByStatement', async (_e, stmtId: number) => {
    try {
      const data = await paymentRepo.getByStatement(stmtId);
      return { success: true, data } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('payment:create', async (_e, data: any) => {
    try {
      const result = await paymentRepo.create(data);
      // Update statement status based on balance
      const balance = await paymentRepo.getBalance(data.StatementID);
      const status = balance.balance <= 0 ? 'Paid' : 'Partially Paid';
      await statementRepo.updateStatus(data.StatementID, status);
      return { success: true, data: result } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('payment:update', async (_e, id: number, data: any) => {
    try {
      const result = await paymentRepo.update(id, data);
      if (result && data.StatementID) {
        const balance = await paymentRepo.getBalance(data.StatementID);
        const status = balance.balance <= 0 ? 'Paid' : 'Partially Paid';
        await statementRepo.updateStatus(data.StatementID, status);
      }
      return { success: true, data: result } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('payment:delete', async (_e, id: number) => {
    try {
      await paymentRepo.softDelete(id);
      return { success: true } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('payment:getBalance', async (_e, stmtId: number) => {
    try {
      const data = await paymentRepo.getBalance(stmtId);
      return { success: true, data } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });
}
