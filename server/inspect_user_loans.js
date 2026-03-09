import pool from './db.js';

async function inspectTable() {
  console.log('Inspecting user_loans table...');
  try {
    const connection = await pool.getConnection();
    const [columns] = await connection.query("SHOW COLUMNS FROM user_loans");
    console.log('Columns:');
    columns.forEach(c => console.log(`- ${c.Field} (${c.Type})`));
    
     console.log('\nInspecting borrow_requests table...');
    const [reqColumns] = await connection.query("SHOW COLUMNS FROM borrow_requests");
    console.log('Columns:');
    reqColumns.forEach(c => console.log(`- ${c.Field} (${c.Type})`));

    connection.release();
    process.exit(0);
  } catch (error) {
    console.error('Inspection failed:', error);
    process.exit(1);
  }
}

inspectTable();
