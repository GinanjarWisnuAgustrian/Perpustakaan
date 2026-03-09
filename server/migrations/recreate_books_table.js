import pool from '../db.js';

const recreateTable = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Connected to database.');
        
        console.log('Dropping existing books table...');
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('DROP TABLE IF EXISTS books');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');
        
        console.log('Creating new books table...');
        await connection.query(`
            CREATE TABLE books (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(500) NOT NULL,
                author VARCHAR(255) NOT NULL,
                isbn VARCHAR(50) NOT NULL UNIQUE,
                
                -- Classification
                section VARCHAR(100) NOT NULL,
                category VARCHAR(100) NOT NULL,
                
                -- Library Info
                library_branch VARCHAR(100),
                shelf_location VARCHAR(100),
                copy_id VARCHAR(50),
                
                -- Status & Format
                status VARCHAR(50) DEFAULT 'available',
                format VARCHAR(50) DEFAULT 'physical',
                
                -- Inventory
                total_copies INT DEFAULT 1,
                available_copies INT DEFAULT 1,
                
                -- Pricing
                price DECIMAL(10, 2) DEFAULT 0.00,
                currency VARCHAR(10) DEFAULT 'USD',
                
                -- Details
                description TEXT,
                language VARCHAR(50) DEFAULT 'English',
                publication_year INT,
                publisher VARCHAR(255),
                keywords TEXT, -- Stored as JSON string
                
                -- Files
                cover_image TEXT,
                pdf_file_path TEXT,
                
                -- Metadata
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        
        console.log('Books table recreated successfully.');
        connection.release();
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
};

recreateTable();
