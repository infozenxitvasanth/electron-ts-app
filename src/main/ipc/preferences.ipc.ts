import { ipcMain } from 'electron';
import { preferencesRepo } from '../repositories/preferences.repo';
import { IpcResult } from '../models';

export function registerPreferencesIpc(): void {
  ipcMain.handle('preferences:get', async () => {
    try {
      const data = await preferencesRepo.get();
      return { success: true, data } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });

  ipcMain.handle('preferences:update', async (_e, data: any) => {
    try {
      const result = await preferencesRepo.update(data);
      return { success: true, data: result } as IpcResult<any>;
    } catch (error: any) {
      return { success: false, error: error.message } as IpcResult<any>;
    }
  });
}
