import pool from '../db.js';

const recreateBooksTable = async () => {
  try {
    const connection = await pool.getConnection();
    
    console.log('Disabling foreign key checks...');
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    
    console.log('Dropping existing books table...');
    await connection.query('DROP TABLE IF EXISTS borrow_requests');
    await connection.query('DROP TABLE IF EXISTS issues');
    await connection.query('DROP TABLE IF EXISTS books');
    
    console.log('Creating books table with correct schema...');
    await connection.query(`
      CREATE TABLE books (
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

    console.log('Recreating borrow_requests table...');
    await connection.query(`
      CREATE TABLE borrow_requests (
        id INT AUTO_INCREMENT PRIMARY KEY,
        request_id VARCHAR(50) UNIQUE NOT NULL,
        user_id INT NOT NULL,
        book_id INT NOT NULL,
        request_type ENUM('borrow', 'reservation', 'return', 'extension') NOT NULL,
        request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        due_date DATE,
        return_date DATE,
        status ENUM('pending', 'approved', 'rejected', 'completed') DEFAULT 'pending',
        admin_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
      )
    `);

    console.log('Recreating issues table...');
    await connection.query(`
      CREATE TABLE issues (
        id INT AUTO_INCREMENT PRIMARY KEY,
        issue_type ENUM('overdue', 'lost_book', 'suspended_member', 'sync_error') NOT NULL,
        user_id INT,
        book_id INT,
        request_id INT,
        description TEXT,
        severity ENUM('low', 'medium', 'high') DEFAULT 'medium',
        status ENUM('open', 'resolved') DEFAULT 'open',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        resolved_at TIMESTAMP NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE SET NULL,
        FOREIGN KEY (request_id) REFERENCES borrow_requests(id) ON DELETE SET NULL
      )
    `);

    console.log('Re-enabling foreign key checks...');
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log('✓ All tables recreated successfully!');
    connection.release();
    process.exit(0);
  } catch (error) {
    console.error('Table recreation failed:', error);
    process.exit(1);
  }
};

recreateBooksTable();
