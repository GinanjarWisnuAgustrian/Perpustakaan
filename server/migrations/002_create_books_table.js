import pool from '../db.js';

const createBooksTable = async () => {
  try {
    const connection = await pool.getConnection();
    
    console.log('Creating books table...');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS books (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(500) NOT NULL,
        author VARCHAR(255),
        isbn VARCHAR(50) UNIQUE,
        category VARCHAR(100),
        section VARCHAR(100),
        cover_image TEXT,
        total_copies INT DEFAULT 1,
        available_copies INT DEFAULT 1,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    console.log('Books table created successfully!');
    connection.release();
  } catch (error) {
    console.error('Books table creation failed:', error);
    throw error;
  }
};

export default createBooksTable;
