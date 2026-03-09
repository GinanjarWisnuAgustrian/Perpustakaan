import pool from './db.js';

async function inspectLoanTables() {
  console.log('Inspecting loan-related tables...');
  const connection = await pool.getConnection();
  try {
    const tables = ['users', 'user_loans', 'borrow_requests'];
    
    for (const table of tables) {
      console.log(`\n--- Table: ${table} ---`);
      try {
        const [columns] = await connection.query(`SHOW COLUMNS FROM ${table}`);
        columns.forEach(c => console.log(`- ${c.Field} (${c.Type})`));
      } catch (e) {
        console.log(`❌ Table ${table} does not exist or error: ${e.message}`);
      }
    }
  } catch (error) {
    console.error('Inspection failed:', error);
  } finally {
    connection.release();
    process.exit(0);
  }
}

inspectLoanTables();
