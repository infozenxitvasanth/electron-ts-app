"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sql = void 0;
exports.isDbConnected = isDbConnected;
exports.getPool = getPool;
exports.closePool = closePool;
const mssql_1 = __importDefault(require("mssql"));
exports.sql = mssql_1.default;
const config = {
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || 'your_password',
    server: process.env.DB_SERVER || 'localhost',
    database: process.env.DB_NAME || 'InvoiceDB',
    options: {
        encrypt: false,
        trustServerCertificate: true,
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000,
    },
    connectionTimeout: 5000,
    requestTimeout: 10000,
};
let pool = null;
let dbConnected = false;
function isDbConnected() {
    return dbConnected;
}
async function getPool() {
    if (!pool) {
        try {
            pool = await new mssql_1.default.ConnectionPool(config).connect();
            dbConnected = true;
            console.log('[DB] Connected to MSSQL');
        }
        catch (err) {
            pool = null;
            dbConnected = false;
            console.warn('[DB] Connection failed:', err.message);
            throw new Error('Database not connected. Please check your SQL Server configuration.');
        }
    }
    return pool;
}
async function closePool() {
    if (pool) {
        await pool.close();
        pool = null;
        dbConnected = false;
        console.log('[DB] Connection pool closed');
    }
}
