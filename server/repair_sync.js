import pool from './db.js';

const repair = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Repairing desynced records...');

        // 1. Fix Approved Requests
        // If borrow_requests is 'approved' AND user_loans is 'requested', set user_loans to 'active'
        const [approvedRes] = await connection.execute(`
            UPDATE user_loans ul
            JOIN borrow_requests br ON ul.user_id = br.user_id AND ul.book_id = br.book_id
            SET ul.status = 'active'
            WHERE br.status = 'approved' AND ul.status = 'requested'
        `);
        console.log(`Fixed ${approvedRes.affectedRows} approved requests (set to active).`);

        // 2. Fix Rejected Requests
        const [rejectedRes] = await connection.execute(`
            UPDATE user_loans ul
            JOIN borrow_requests br ON ul.user_id = br.user_id AND ul.book_id = br.book_id
            SET ul.status = 'rejected'
            WHERE br.status = 'rejected' AND ul.status = 'requested'
        `);
        console.log(`Fixed ${rejectedRes.affectedRows} rejected requests.`);

        // 3. Fix Cancelled Requests (if any stray ones)
        const [cancelledRes] = await connection.execute(`
            UPDATE user_loans ul
            JOIN borrow_requests br ON ul.user_id = br.user_id AND ul.book_id = br.book_id
            SET ul.status = 'cancelled'
            WHERE br.status = 'cancelled' AND ul.status = 'requested'
        `);
        console.log(`Fixed ${cancelledRes.affectedRows} cancelled requests.`);

         // 4. Fix Completed/Returned Requests
        const [returnedRes] = await connection.execute(`
             UPDATE user_loans ul
            JOIN borrow_requests br ON ul.user_id = br.user_id AND ul.book_id = br.book_id
            SET ul.status = 'returned'
            WHERE br.status = 'completed' AND ul.status IN ('active', 'overdue', 'requested')
        `);
        console.log(`Fixed ${returnedRes.affectedRows} returned requests.`);

        connection.release();
        process.exit(0);
    } catch (error) {
        console.error('Repair failed:', error);
        process.exit(1);
    }
};

repair();
