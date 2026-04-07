import mysql from 'mysql2/promise';

// ✅ Create MySQL pool
const pool = mysql.createPool({
  host: '127.0.0.1',
  user: 'root',
  password: '', // ⚠️ IMPORTANT: agar password hai toh yaha likh, warna empty rehne de
  database: 'cp_platform',
  port: 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// ✅ Test connection (auto run on server start)
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ MySQL Connected Successfully');
    connection.release();
  } catch (error) {
    console.error('❌ MySQL Connection Failed:', error.message);
  }
})();

// ✅ Query function
export const query = async (sql, values = []) => {
  try {
    const [results] = await pool.execute(sql, values);
    return results;
  } catch (error) {
    console.error('Database Error:', error.message);
    throw error;
  }
};

export default pool;