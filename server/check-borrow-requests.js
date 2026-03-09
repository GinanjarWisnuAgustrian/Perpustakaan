import pool from './db.js';

async function checkBorrowRequests() {
  console.log('Checking borrow_requests table...');
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query("SHOW TABLES LIKE 'borrow_requests'");
    if (rows.length === 0) {
      console.log('❌ Table borrow_requests DOES NOT exist.');
    } else {
      console.log('✅ Table borrow_requests exists.');
      const [columns] = await connection.query("SHOW COLUMNS FROM borrow_requests");
      columns.forEach(c => console.log(`- ${c.Field} (${c.Type})`));
    }
  } catch (error) {
    console.error('Check failed:', error);
  } finally {
    connection.release();
    process.exit(0);
  }
}

checkBorrowRequests();
