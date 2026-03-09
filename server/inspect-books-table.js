import pool from './db.js';

async function inspectBooksTable() {
  console.log('Inspecting books table...');
  try {
    const connection = await pool.getConnection();
    const [columns] = await connection.query("SHOW COLUMNS FROM books");
    console.log('Columns:');
    columns.forEach(c => console.log(`- ${c.Field} (${c.Type})`));
    connection.release();
    process.exit(0);
  } catch (error) {
    console.error('Inspection failed:', error);
    process.exit(1);
  }
}

inspectBooksTable();
