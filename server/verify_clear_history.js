import pool from './db.js';

const verify = async () => {
    try {
        const connection = await pool.getConnection();
        const userId = 1;

        console.log('1. Seeding history data...');
        // Insert various statuses
        const statuses = ['returned', 'cancelled', 'rejected', 'overdue', 'active'];
        
        for (const status of statuses) {
             await connection.execute(
                `INSERT INTO user_loans (user_id, book_id, pickup_date, duration_days, status, request_date) 
                 VALUES (?, 1, NOW(), 14, ?, NOW())`,
                [userId, status]
            );
        }
        
        console.log('2. Running CLEAR HISTORY logic...');
        // Simulate DELETE /history
         await connection.execute(
            `DELETE FROM user_loans 
             WHERE user_id = ? AND status IN ('returned', 'cancelled', 'rejected', 'overdue', 'lost', 'damaged')`,
            [userId]
        );

        console.log('3. Verifying remaining loans...');
        const [remaining] = await connection.execute(
            'SELECT status FROM user_loans WHERE user_id = ?',
            [userId]
        );

        console.log('Remaining Statuses:', remaining.map(r => r.status));

        // Check: 'active' should remain. Others should be gone.
        const activeExists = remaining.some(r => r.status === 'active');
        const historyGone = !remaining.some(r => ['returned', 'cancelled', 'rejected', 'overdue'].includes(r.status));

        if (activeExists && historyGone) {
            console.log('SUCCESS: Only active loans remain.');
        } else {
            console.error('FAILURE: Historical loans still exist or active deleted.');
        }

        connection.release();
        process.exit(0);
    } catch (error) {
        console.error('Verification failed:', error);
        process.exit(1);
    }
};

verify();
