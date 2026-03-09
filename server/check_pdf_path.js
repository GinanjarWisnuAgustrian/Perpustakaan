import pool from './db.js';

async function checkBook() {
  try {
    const [rows] = await pool.query('SELECT title, pdf_file_path FROM books WHERE title LIKE "%dabger%"');
    console.log('Books found:', rows);
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

checkBook();
