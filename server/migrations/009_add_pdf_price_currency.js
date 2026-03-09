import pool from '../db.js';

const addPdfPriceCurrency = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('Adding PDF, Price, and Currency columns to books table...');

    // Add pdf_file_path
    try {
        await connection.query('ALTER TABLE books ADD COLUMN pdf_file_path TEXT DEFAULT NULL AFTER cover_image');
        console.log('Added pdf_file_path column');
    } catch (err) {
        if (err.code !== 'ER_DUP_FIELDNAME') throw err;
        console.log('pdf_file_path column already exists');
    }

    // Add price
    try {
        await connection.query('ALTER TABLE books ADD COLUMN price DECIMAL(10, 2) DEFAULT 0.00 AFTER pdf_file_path');
        console.log('Added price column');
    } catch (err) {
        if (err.code !== 'ER_DUP_FIELDNAME') throw err;
        console.log('price column already exists');
    }

    // Add currency
    try {
        await connection.query("ALTER TABLE books ADD COLUMN currency VARCHAR(10) DEFAULT 'USD' AFTER price");
        console.log('Added currency column');
    } catch (err) {
        if (err.code !== 'ER_DUP_FIELDNAME') throw err;
        console.log('currency column already exists');
    }

    console.log('Migration 009 completed successfully!');
    connection.release();
  } catch (error) {
    console.error('Migration 009 failed:', error);
    throw error;
  }
};

export default addPdfPriceCurrency;
