import { ipcMain } from 'electron';
import { itemRepo } from '../repositories/item.repo';
import { IpcResult } from '../models';

export function registerItemIpc(): void {
  ipcMain.handle('item:getAll', async (_e, filters?: any) => {
    try {
      const data = await itemRepo.getAll(filters);
      return { success: true, data } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('item:getById', async (_e, id: number) => {
    try {
      const data = await itemRepo.getById(id);
      return { success: true, data } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('item:create', async (_e, data: any) => {
    try {
      const result = await itemRepo.create(data);
      return { success: true, data: result } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('item:update', async (_e, id: number, data: any) => {
    try {
      const result = await itemRepo.update(id, data);
      return { success: true, data: result } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('item:delete', async (_e, id: number) => {
    try {
      await itemRepo.softDelete(id);
      return { success: true } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('item:getStock', async (_e, id: number) => {
    try {
      const stock = await itemRepo.getStock(id);
      return { success: true, data: stock } as IpcResult<number>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<number>;
    }
  });
}
