import { ipcMain } from 'electron';
import { partyRepo } from '../repositories/party.repo';
import { IpcResult } from '../models';

export function registerPartyIpc(): void {
  ipcMain.handle('party:getAll', async (_e, type?: string, filters?: any) => {
    try {
      const f = { ...filters, partyType: type || filters?.partyType };
      const data = await partyRepo.getAll(f);
      return { success: true, data } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('party:getById', async (_e, id: number) => {
    try {
      const data = await partyRepo.getById(id);
      return { success: true, data } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('party:create', async (_e, data: any) => {
    try {
      const result = await partyRepo.create(data);
      return { success: true, data: result } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('party:update', async (_e, id: number, data: any) => {
    try {
      const result = await partyRepo.update(id, data);
      return { success: true, data: result } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('party:delete', async (_e, id: number) => {
    try {
      await partyRepo.softDelete(id);
      return { success: true } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });
}
