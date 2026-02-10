"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
// Type-safe IPC invoke helper
function invoke(channel, ...args) {
    return electron_1.ipcRenderer.invoke(channel, ...args);
}
const api = {
    statement: {
        getAll: (type, filters) => invoke('statement:getAll', type, filters),
        getById: (id) => invoke('statement:getById', id),
        create: (data) => invoke('statement:create', data),
        update: (id, data) => invoke('statement:update', id, data),
        delete: (id) => invoke('statement:delete', id),
        getNextNumber: (type) => invoke('statement:getNextNumber', type),
    },
    party: {
        getAll: (type, filters) => invoke('party:getAll', type, filters),
        getById: (id) => invoke('party:getById', id),
        create: (data) => invoke('party:create', data),
        update: (id, data) => invoke('party:update', id, data),
        delete: (id) => invoke('party:delete', id),
    },
    payment: {
        getByStatement: (stmtId) => invoke('payment:getByStatement', stmtId),
        create: (data) => invoke('payment:create', data),
        update: (id, data) => invoke('payment:update', id, data),
        delete: (id) => invoke('payment:delete', id),
        getBalance: (stmtId) => invoke('payment:getBalance', stmtId),
    },
    item: {
        getAll: (filters) => invoke('item:getAll', filters),
        getById: (id) => invoke('item:getById', id),
        create: (data) => invoke('item:create', data),
        update: (id, data) => invoke('item:update', id, data),
        delete: (id) => invoke('item:delete', id),
        getStock: (id) => invoke('item:getStock', id),
    },
    preferences: {
        get: () => invoke('preferences:get'),
        update: (data) => invoke('preferences:update', data),
    },
    trash: {
        getAll: (filter) => invoke('trash:getAll', filter),
        restore: (entityType, id) => invoke('trash:restore', entityType, id),
        permanentDelete: (entityType, id) => invoke('trash:permanentDelete', entityType, id),
    },
    report: {
        sales: (filters) => invoke('report:sales', filters),
        clients: (filters) => invoke('report:clients', filters),
        items: (filters) => invoke('report:items', filters),
        purchases: (filters) => invoke('report:purchases', filters),
    },
    pdf: {
        generate: (statementId) => invoke('pdf:generate', statementId),
        print: (statementId) => invoke('pdf:print', statementId),
    },
};
electron_1.contextBridge.exposeInMainWorld('api', api);
