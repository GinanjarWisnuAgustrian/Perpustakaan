import pool from '../db.js';

const createPaymentsTable = async () => {
  try {
    const connection = await pool.getConnection();
    
    console.log('Creating payments table...');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        payment_id VARCHAR(50) UNIQUE NOT NULL,
        user_id INT NOT NULL,
        book_id INT DEFAULT NULL,
        payment_type ENUM('book_purchase', 'borrowing_fee', 'late_fee', 'membership_fee', 'reservation_fee') NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        currency VARCHAR(10) DEFAULT 'USD',
        payment_method ENUM('cash', 'credit_card', 'paypal', 'bank_transfer') NOT NULL,
        payment_status ENUM('paid', 'pending', 'failed', 'refunded') DEFAULT 'pending',
        transaction_reference VARCHAR(255) DEFAULT NULL,
        card_last_four VARCHAR(4) DEFAULT NULL,
        billing_address JSON DEFAULT NULL,
        payment_description TEXT DEFAULT NULL,
        admin_notes TEXT DEFAULT NULL,
        is_offline BOOLEAN DEFAULT FALSE,
        sync_status ENUM('synced', 'pending_sync', 'sync_failed') DEFAULT 'synced',
        synced_at TIMESTAMP NULL DEFAULT NULL,
        created_by INT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        refunded_at TIMESTAMP NULL DEFAULT NULL,
        refund_reason TEXT DEFAULT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE SET NULL,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_user_id (user_id),
        INDEX idx_payment_status (payment_status),
        INDEX idx_payment_type (payment_type),
        INDEX idx_created_at (created_at),
        INDEX idx_payment_method (payment_method)
      )
    `);

    console.log('Payments table created successfully!');
    connection.release();
  } catch (error) {
    console.error('Payments table creation failed:', error);
    throw error;
  }
};

export default createPaymentsTable;
