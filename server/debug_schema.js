import pool from './db.js';

const checkSchema = async () => {
  try {
    const [columns] = await pool.query('SHOW COLUMNS FROM users');
    console.log('Current Schema:', JSON.stringify(columns, null, 2));
    process.exit(0);
  } catch (error) {
    console.error('Error fetching schema:', error);
    process.exit(1);
  }
};

checkSchema();
