import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load .env from current directory
dotenv.config();

async function checkBooks() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    const [rows] = await connection.execute('SELECT id, title, format FROM books');
    console.log('Books in DB:', rows);

    await connection.end();
  } catch (error) {
    console.error('Error:', error);
  }
}

checkBooks();
