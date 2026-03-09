import pool from '../db.js';

const run = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Adding cancelled status to user_loans and borrow_requests...');

        // Update user_loans
        await connection.query(`
            ALTER TABLE user_loans 
            MODIFY COLUMN status ENUM('requested', 'active', 'returned', 'overdue', 'lost', 'damaged', 'cancelled') 
            NOT NULL DEFAULT 'requested'
        `);
        console.log('Updated user_loans status enum.');

        // Update borrow_requests
        await connection.query(`
            ALTER TABLE borrow_requests 
            MODIFY COLUMN status ENUM('pending', 'approved', 'rejected', 'completed', 'cancelled') 
            NOT NULL DEFAULT 'pending'
        `);
        console.log('Updated borrow_requests status enum.');

        connection.release();
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
};

run();
