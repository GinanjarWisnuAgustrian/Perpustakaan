import pool from './db.js';

async function checkUserLoans() {
  console.log('Checking user_loans table...');
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query("SHOW TABLES LIKE 'user_loans'");
    if (rows.length === 0) {
      console.log('❌ Table user_loans DOES NOT exist.');
    } else {
      console.log('✅ Table user_loans exists.');
      const [columns] = await connection.query("SHOW COLUMNS FROM user_loans");
      columns.forEach(c => console.log(`- ${c.Field} (${c.Type})`));
    }
  } catch (error) {
    console.error('Check failed:', error);
  } finally {
    connection.release();
    process.exit(0);
  }
}

checkUserLoans();
