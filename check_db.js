
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'libro',
  port: parseInt(process.env.DB_PORT || '3306'),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

async function checkBooks() {
  try {
    const pool = mysql.createPool(dbConfig);
    console.log('Connected to database...');

    const [rows] = await pool.execute('SELECT id, title, created_at, category, section, price FROM books ORDER BY created_at DESC LIMIT 5');
    
    console.log('--- LATEST 5 BOOKS ---');
    if (rows.length === 0) {
        console.log('No books found.');
    } else {
        rows.forEach(book => {
            console.log(`ID: ${book.id} | Title: ${book.title} | Category: ${book.category} | Created: ${book.created_at} | Price: ${book.price}`);
        });
    }
    console.log('----------------------');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkBooks();
