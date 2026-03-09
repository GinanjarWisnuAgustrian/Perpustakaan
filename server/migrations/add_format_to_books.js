import pool from '../db.js';

const addFormatColumn = async () => {
    console.log('Adding format column to books table...');
    try {
        const connection = await pool.getConnection();

        // Check if column exists
        const [columns] = await connection.query(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'books' AND COLUMN_NAME = 'format'
        `);

        if (columns.length === 0) {
            await connection.query(`
                ALTER TABLE books 
                ADD COLUMN format ENUM('physical', 'digital') NOT NULL DEFAULT 'physical' AFTER section
            `);
            console.log('✅ Added format column.');
        } else {
            console.log('ℹ️ Format column already exists.');
        }

        // Update ID 1 (Milk and Honey) and maybe others to be digital for testing
        // Assuming ID 1 exists. We can also try to update by title if ID 1 isn't it.
        // Let's update by title just in case.
        await connection.query(`
            UPDATE books SET format = 'digital' WHERE title LIKE '%Milk and Honey%'
        `);
        console.log('✅ Updated "Milk and Honey" to be digital.');
        
        // Let's also ensure book ID 1 is digital if title match failed or ID 1 is something else we want to test
        await connection.query(`UPDATE books SET format = 'digital' WHERE id = 1`);
        
        console.log('✅ Ensured book ID 1 is digital.');

        connection.release();
        process.exit(0);

    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
};

addFormatColumn();
