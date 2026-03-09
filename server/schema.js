import pool from './db.js';

const createUsersTable = async () => {
    try {
        const connection = await pool.getConnection();
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                profile_image VARCHAR(255) DEFAULT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('user', 'admin') DEFAULT 'user',
                phone VARCHAR(20) DEFAULT NULL,
                member_id VARCHAR(50) UNIQUE DEFAULT NULL,
                borrowed_books_count INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('Users table checked/created successfully.');
        
        // Add columns if they don't exist (for existing tables)
        const [columns] = await connection.query(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'
        `);
        
        const existingColumns = columns.map(col => col.COLUMN_NAME);
        
        if (!existingColumns.includes('profile_image')) {
            await connection.query('ALTER TABLE users ADD COLUMN profile_image VARCHAR(255) DEFAULT NULL AFTER email');
            console.log('Added profile_image column to users table');
        }
        
        if (!existingColumns.includes('phone')) {
            await connection.query('ALTER TABLE users ADD COLUMN phone VARCHAR(20) DEFAULT NULL AFTER role');
            console.log('Added phone column to users table');
        }
        
        if (!existingColumns.includes('member_id')) {
            await connection.query('ALTER TABLE users ADD COLUMN member_id VARCHAR(50) UNIQUE DEFAULT NULL AFTER phone');
            console.log('Added member_id column to users table');
        }
        
        if (!existingColumns.includes('borrowed_books_count')) {
            await connection.query('ALTER TABLE users ADD COLUMN borrowed_books_count INT DEFAULT 0 AFTER member_id');
            console.log('Added borrowed_books_count column to users table');
        }
        
        connection.release();
    } catch (error) {
        console.error('Error creating users table:', error);
    }
};

export default createUsersTable;
