import { ipcMain } from 'electron';
import { trashRepo } from '../repositories/trash.repo';
import { partyRepo } from '../repositories/party.repo';
import { itemRepo } from '../repositories/item.repo';
import { statementRepo } from '../repositories/statement.repo';
import { paymentRepo } from '../repositories/payment.repo';
import { stockRepo } from '../repositories/stock.repo';
import { IpcResult } from '../models';

export function registerTrashIpc(): void {
  ipcMain.handle('trash:getAll', async (_e, filter?: string) => {
    try {
      const data = await trashRepo.getAll(filter);
      return { success: true, data } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('trash:restore', async (_e, entityType: string, id: number) => {
    try {
      switch (entityType) {
        case 'Party': await partyRepo.restore(id); break;
        case 'ItemMaster': await itemRepo.restore(id); break;
        case 'Statement':
          await statementRepo.restore(id);
          await stockRepo.restoreByStatement(id);
          break;
        case 'Payment': await paymentRepo.restore(id); break;
      }
      return { success: true } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('trash:permanentDelete', async (_e, entityType: string, id: number) => {
    try {
      switch (entityType) {
        case 'Party': await partyRepo.permanentDelete(id); break;
        case 'ItemMaster': await itemRepo.permanentDelete(id); break;
        case 'Statement': await statementRepo.permanentDelete(id); break;
        case 'Payment': await paymentRepo.permanentDelete(id); break;
      }
      return { success: true } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });
}
