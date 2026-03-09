import pool from '../db.js';

const createPaymentAuditLogTable = async () => {
  try {
    const connection = await pool.getConnection();
    
    console.log('Creating payment_audit_log table...');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS payment_audit_log (
        id INT AUTO_INCREMENT PRIMARY KEY,
        payment_id INT NOT NULL,
        admin_id INT NOT NULL,
        action VARCHAR(50) NOT NULL,
        old_value JSON DEFAULT NULL,
        new_value JSON DEFAULT NULL,
        ip_address VARCHAR(45) DEFAULT NULL,
        user_agent TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE CASCADE,
        FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_payment_id (payment_id),
        INDEX idx_admin_id (admin_id),
        INDEX idx_created_at (created_at)
      )
    `);

    console.log('Payment audit log table created successfully!');
    connection.release();
  } catch (error) {
    console.error('Payment audit log table creation failed:', error);
    throw error;
  }
};

export default createPaymentAuditLogTable;
