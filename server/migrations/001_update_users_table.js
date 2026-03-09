import pool from '../db.js';

const updateUsersTable = async () => {
  try {
    const connection = await pool.getConnection();
    
    console.log('Starting users table migration...');

    // Check and add columns one by one to avoid errors if they already exist
    const columnsToAdd = [
      { name: 'member_id', sql: "ALTER TABLE users ADD COLUMN member_id VARCHAR(50) UNIQUE AFTER id" },
      { name: 'phone', sql: "ALTER TABLE users ADD COLUMN phone VARCHAR(20) AFTER email" },
      { name: 'username', sql: "ALTER TABLE users ADD COLUMN username VARCHAR(100) UNIQUE AFTER email" },
      { name: 'profile_image', sql: "ALTER TABLE users ADD COLUMN profile_image TEXT AFTER password" },
      { name: 'department', sql: "ALTER TABLE users ADD COLUMN department VARCHAR(255) AFTER role" },
      { name: 'membership_type', sql: "ALTER TABLE users ADD COLUMN membership_type VARCHAR(100) DEFAULT 'Standard' AFTER department" },
      { name: 'account_status', sql: "ALTER TABLE users ADD COLUMN account_status ENUM('active', 'suspended') DEFAULT 'active' AFTER membership_type" },
      { name: 'borrowed_books_count', sql: "ALTER TABLE users ADD COLUMN borrowed_books_count INT DEFAULT 0 AFTER account_status" },
      { name: 'last_login', sql: "ALTER TABLE users ADD COLUMN last_login TIMESTAMP NULL AFTER created_at" },
      { name: 'last_action', sql: "ALTER TABLE users ADD COLUMN last_action VARCHAR(255) AFTER last_login" }
    ];

    for (const column of columnsToAdd) {
      const [existing] = await connection.query(`SHOW COLUMNS FROM users LIKE '${column.name}'`);
      if (existing.length === 0) {
        console.log(`Adding column: ${column.name}`);
        await connection.query(column.sql);
      } else {
        console.log(`Column ${column.name} already exists, skipping.`);
      }
    }

    // Generate member_id for existing users without one
    const [usersWithoutMemberId] = await connection.query(
      "SELECT id FROM users WHERE member_id IS NULL"
    );
    
    for (const user of usersWithoutMemberId) {
      const memberId = `MEM${String(user.id).padStart(6, '0')}`;
      await connection.query(
        "UPDATE users SET member_id = ? WHERE id = ?",
        [memberId, user.id]
      );
      console.log(`Generated member_id ${memberId} for user ${user.id}`);
    }

    console.log('Users table migration completed successfully!');
    connection.release();
  } catch (error) {
    console.error('Users table migration failed:', error);
    throw error;
  }
};

export default updateUsersTable;
