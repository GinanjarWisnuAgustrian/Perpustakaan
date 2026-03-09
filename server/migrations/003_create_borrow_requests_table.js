import pool from '../db.js';

const createBorrowRequestsTable = async () => {
  try {
    const connection = await pool.getConnection();
    
    console.log('Creating borrow_requests table...');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS borrow_requests (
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

    console.log('Borrow_requests table created successfully!');
    connection.release();
  } catch (error) {
    console.error('Borrow_requests table creation failed:', error);
    throw error;
  }
};

export default createBorrowRequestsTable;
