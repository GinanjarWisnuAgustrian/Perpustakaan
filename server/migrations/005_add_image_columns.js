import pool from '../db.js';

const migration005 = async () => {
  const connection = await pool.getConnection();
  
  try {
    console.log('Running migration 005: Add image columns and create payments table...');

    // Add profile_image column to users table if it doesn't exist
    const [userColumns] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'libro' AND TABLE_NAME = 'users' AND COLUMN_NAME = 'profile_image'
    `);

    if (userColumns.length === 0) {
      await connection.query(`
        ALTER TABLE users 
        ADD COLUMN profile_image VARCHAR(255) DEFAULT NULL AFTER email
      `);
      console.log('✓ Added profile_image column to users table');
    } else {
      console.log('✓ profile_image column already exists in users table');
    }

    // Add cover_image column to books table if it doesn't exist
    const [bookColumns] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'libro' AND TABLE_NAME = 'books' AND COLUMN_NAME = 'cover_image'
    `);

    if (bookColumns.length === 0) {
      await connection.query(`
        ALTER TABLE books 
        ADD COLUMN cover_image VARCHAR(255) DEFAULT NULL AFTER isbn
      `);
      console.log('✓ Added cover_image column to books table');
    } else {
      console.log('✓ cover_image column already exists in books table');
    }

    // Create payments table if it doesn't exist
    await connection.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        book_id INT NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        payment_method VARCHAR(50) NOT NULL,
        card_last_four VARCHAR(4),
        billing_address TEXT,
        status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
        transaction_id VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
        INDEX idx_user_payments (user_id),
        INDEX idx_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('✓ Created payments table');

    // Create user_loans table for tracking borrowing
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user_loans (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        book_id INT NOT NULL,
        pickup_date DATE,
        duration_days INT DEFAULT 14,
        status ENUM('requested', 'active', 'returned', 'overdue') DEFAULT 'requested',
        request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        approved_date TIMESTAMP NULL,
        return_date TIMESTAMP NULL,
        return_requested BOOLEAN DEFAULT FALSE,
        notes TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
        INDEX idx_user_loans (user_id),
        INDEX idx_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('✓ Created user_loans table');

    console.log('Migration 005 completed successfully!');
    connection.release();
  } catch (error) {
    connection.release();
    console.error('Migration 005 failed:', error);
    throw error;
  }
};

export default migration005;
