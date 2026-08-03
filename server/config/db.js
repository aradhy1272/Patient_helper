const mysql = require('mysql2/promise');

const pool = mysql.createPool(
  process.env.DATABASE_URL
    ? { uri: process.env.DATABASE_URL, waitForConnections: true, connectionLimit: 10 }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        database: process.env.DB_NAME || 'mediconnect',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        waitForConnections: true,
        connectionLimit: 10,
      }
);

async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return { rows: Array.isArray(rows) ? rows : [] };
}

async function connect() {
  const connection = await pool.getConnection();

  return {
    query: async (sql, params = []) => {
      const [rows] = await connection.execute(sql, params);
      return { rows: Array.isArray(rows) ? rows : [] };
    },
    beginTransaction: () => connection.beginTransaction(),
    commit: () => connection.commit(),
    rollback: () => connection.rollback(),
    release: () => connection.release(),
  };
}

module.exports = { query, connect };
