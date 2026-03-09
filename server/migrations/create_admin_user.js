import pool from '../db.js';
import bcrypt from 'bcrypt';

const createAdminUser = async () => {
  try {
    const connection = await pool.getConnection();
    
    console.log('Creating admin user...');

    // Check if admin already exists
    const [existing] = await connection.execute(
      'SELECT * FROM users WHERE email = ?',
      ['admin@libro.com']
    );

    if (existing.length > 0) {
      console.log('Admin user already exists!');
      connection.release();
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Create admin user
    await connection.execute(
      `INSERT INTO users (name, email, password, role, member_id, phone)
       VALUES (?, ?, ?, ?, ?, ?)`,
      ['Admin User', 'admin@libro.com', hashedPassword, 'admin', 'ADM-001', '+1234567890']
    );

    console.log('Admin user created successfully!');
    console.log('Email: admin@libro.com');
    console.log('Password: admin123');
    
    connection.release();
  } catch (error) {
    console.error('Error creating admin user:', error);
    throw error;
  }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  createAdminUser()
    .then(() => {
      console.log('Admin user setup completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Admin user setup failed:', error);
      process.exit(1);
    });
}

export default createAdminUser;
