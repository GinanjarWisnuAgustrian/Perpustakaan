import pool from './db.js';

const migrateSchema = async () => {
  try {
    const connection = await pool.getConnection();
    
    // Check if 'name' column exists
    const [columns] = await connection.query("SHOW COLUMNS FROM users LIKE 'name'");
    if (columns.length === 0) {
        console.log("Adding 'name' column...");
        await connection.query("ALTER TABLE users ADD COLUMN name VARCHAR(255) NOT NULL AFTER id");
    } else {
        console.log("'name' column already exists.");
    }

    // Check if 'role' column exists
    const [roleColumns] = await connection.query("SHOW COLUMNS FROM users LIKE 'role'");
    if (roleColumns.length === 0) {
        console.log("Adding 'role' column...");
        // Assuming email is there, add after email
        await connection.query("ALTER TABLE users ADD COLUMN role ENUM('user', 'admin') DEFAULT 'user' AFTER email");
    } else {
        console.log("'role' column already exists.");
    }

    console.log("Migration complete.");
    connection.release();
    process.exit(0);

  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

migrateSchema();
