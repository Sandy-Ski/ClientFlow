
import mysql from 'mysql2/promise';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sslConfig = env.DB_SSL
  ? {
      ca: fs.readFileSync(
        path.resolve(__dirname, '../../certs/tidb-ca.pem'),
        'utf8'
      ),
      rejectUnauthorized: true,
    }
  : undefined;

export const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  ...(sslConfig && { ssl: sslConfig }),
});

export const testDatabaseConnection = async () => {
  const connection = await pool.getConnection();

  try {
    await connection.query('SELECT 1');
    console.log('Database connected successfully!');
  } finally {
    connection.release();
  }
};
