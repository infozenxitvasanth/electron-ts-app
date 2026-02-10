import { contextBridge, ipcRenderer } from 'electron';

// Type-safe IPC invoke helper
function invoke<T>(channel: string, ...args: any[]): Promise<T> {
  return ipcRenderer.invoke(channel, ...args);
}

const api = {
  statement: {
    getAll: (type: string, filters?: any) => invoke('statement:getAll', type, filters),
    getById: (id: number) => invoke('statement:getById', id),
    create: (data: any) => invoke('statement:create', data),
    update: (id: number, data: any) => invoke('statement:update', id, data),
    delete: (id: number) => invoke('statement:delete', id),
    getNextNumber: (type: string) => invoke<string>('statement:getNextNumber', type),
  },
  party: {
    getAll: (type?: string, filters?: any) => invoke('party:getAll', type, filters),
    getById: (id: number) => invoke('party:getById', id),
    create: (data: any) => invoke('party:create', data),
    update: (id: number, data: any) => invoke('party:update', id, data),
    delete: (id: number) => invoke('party:delete', id),
  },
  payment: {
    getByStatement: (stmtId: number) => invoke('payment:getByStatement', stmtId),
    create: (data: any) => invoke('payment:create', data),
    update: (id: number, data: any) => invoke('payment:update', id, data),
    delete: (id: number) => invoke('payment:delete', id),
    getBalance: (stmtId: number) => invoke('payment:getBalance', stmtId),
  },
  item: {
    getAll: (filters?: any) => invoke('item:getAll', filters),
    getById: (id: number) => invoke('item:getById', id),
    create: (data: any) => invoke('item:create', data),
    update: (id: number, data: any) => invoke('item:update', id, data),
    delete: (id: number) => invoke('item:delete', id),
    getStock: (id: number) => invoke<number>('item:getStock', id),
  },
  preferences: {
    get: () => invoke('preferences:get'),
    update: (data: any) => invoke('preferences:update', data),
  },
  trash: {
    getAll: (filter?: string) => invoke('trash:getAll', filter),
    restore: (entityType: string, id: number) => invoke('trash:restore', entityType, id),
    permanentDelete: (entityType: string, id: number) => invoke('trash:permanentDelete', entityType, id),
  },
  report: {
    sales: (filters?: any) => invoke('report:sales', filters),
    clients: (filters?: any) => invoke('report:clients', filters),
    items: (filters?: any) => invoke('report:items', filters),
    purchases: (filters?: any) => invoke('report:purchases', filters),
  },
  pdf: {
    generate: (statementId: number) => invoke('pdf:generate', statementId),
    print: (statementId: number) => invoke('pdf:print', statementId),
  },
};

contextBridge.exposeInMainWorld('api', api);

// Type declaration for renderer access
export type ApiType = typeof api;
