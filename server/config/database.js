import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Database Configuration
 * Creates a connection pool for MySQL
 * Supports both individual connections and pooling
 */

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'cp_platform',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelayMs: 0,
  multipleStatements: false,
});

/**
 * Execute query with pooled connection
 * @param {string} sql - SQL query
 * @param {array} values - Query parameters
 * @returns {Promise} Query result
 */
export const query = async (sql, values = []) => {
  const connection = await pool.getConnection();
  try {
    const [results] = await connection.execute(sql, values);
    return results;
  } catch (error) {
    console.error('Database Error:', error);
    throw error;
  } finally {
    connection.release();
  }
};

/**
 * Get a single connection for transaction handling
 * @returns {Promise} MySQL connection
 */
export const getConnection = async () => {
  return await pool.getConnection();
};

export default pool;
