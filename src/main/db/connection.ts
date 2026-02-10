import sql from 'mssql';

const config: sql.config = {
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

let pool: sql.ConnectionPool | null = null;
let dbConnected = false;

export function isDbConnected(): boolean {
  return dbConnected;
}

export async function getPool(): Promise<sql.ConnectionPool> {
  if (!pool) {
    try {
      pool = await new sql.ConnectionPool(config).connect();
      dbConnected = true;
      console.log('[DB] Connected to MSSQL');
    } catch (err: any) {
      pool = null;
      dbConnected = false;
      console.warn('[DB] Connection failed:', err.message);
      throw new Error('Database not connected. Please check your SQL Server configuration.');
    }
  }
  return pool;
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.close();
    pool = null;
    dbConnected = false;
    console.log('[DB] Connection pool closed');
  }
}

export { sql };
