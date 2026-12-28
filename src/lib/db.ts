import mysql, { type Pool } from 'mysql2/promise';

declare global {
  var __leelaMysqlPool: Pool | undefined;
}

export function getDbPool(): Pool {
  if (globalThis.__leelaMysqlPool) {
    return globalThis.__leelaMysqlPool;
  }

  const host = process.env.DB_HOST || '127.0.0.1';
  const port = Number(process.env.DB_PORT || '3306');
  const database = process.env.DB_NAME || 'leela_realty';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD ?? '';

  const pool = mysql.createPool({
    host,
    port,
    database,
    user,
    password,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    timezone: 'Z',
  });

  if (process.env.NODE_ENV !== 'production') {
    globalThis.__leelaMysqlPool = pool;
  }

  return pool;
}
