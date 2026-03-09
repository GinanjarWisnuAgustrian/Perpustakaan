const mysql = require('mysql2/promise');
require('dotenv').config();

async function inspectSchema() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    console.log('--- Payments Table ---');
    try {
      const [rows] = await connection.execute('DESCRIBE payments');
      console.log(rows);
    } catch (e) {
      console.log('Payments table does not exist or error:', e.message);
    }

    console.log('\n--- Books Table ---');
    const [bookRows] = await connection.execute('DESCRIBE books');
    console.log(bookRows);

    await connection.end();
  } catch (error) {
    console.error('Error:', error);
  }
}

inspectSchema();
