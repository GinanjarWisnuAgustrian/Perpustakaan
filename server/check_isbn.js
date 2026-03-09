import pool from './db.js';

async function checkIsbn() {
  try {
    const [rows] = await pool.query('SELECT * FROM books WHERE isbn = "12345678"');
    console.log('Books found:', rows.length);
    if (rows.length > 0) {
        console.log('Book:', rows[0].title);
    }
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

checkIsbn();
