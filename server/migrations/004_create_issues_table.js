import pool from '../db.js';

const createIssuesTable = async () => {
  try {
    const connection = await pool.getConnection();
    
    console.log('Creating issues table...');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS issues (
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

    console.log('Issues table created successfully!');
    connection.release();
  } catch (error) {
    console.error('Issues table creation failed:', error);
    throw error;
  }
};

export default createIssuesTable;
