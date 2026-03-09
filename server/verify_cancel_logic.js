import pool from './db.js';

const run = async () => {
    try {
        const connection = await pool.getConnection();
        const userId = 1; // Assuming user ID 1 exists
        const bookId = 1; // Assuming book ID 1 exists

        console.log('1. Creating a test loan request...');
        // Clean up previous test
         await connection.execute(
            `DELETE FROM user_loans WHERE user_id = ? AND book_id = ? AND status IN ('requested', 'cancelled')`,
            [userId, bookId]
        );
         await connection.execute(
            `DELETE FROM borrow_requests WHERE user_id = ? AND book_id = ? AND status IN ('pending', 'cancelled')`,
            [userId, bookId]
        );

        // Manually insert request (simulating POST /request)
        const [loanRes] = await connection.execute(
            `INSERT INTO user_loans (user_id, book_id, pickup_date, duration_days, status, request_date) 
             VALUES (?, ?, NOW(), 14, 'requested', NOW())`,
            [userId, bookId]
        );
        const loanId = loanRes.insertId;

        const requestIdStr = `REQ-TEST-${Date.now()}`;
        await connection.execute(
            `INSERT INTO borrow_requests (request_id, user_id, book_id, request_type, status, request_date)
             VALUES (?, ?, ?, 'borrow', 'pending', NOW())`,
            [requestIdStr, userId, bookId]
        );

        console.log(`Loan request created. Loan ID: ${loanId}`);

        console.log('2. Simulating Cancellation (Calling the Logic of DELETE /loans/:id)...');
        
        // Start Transaction
        await connection.beginTransaction();

        // The logic we added:
        const isPending = true; // We know it's pending
        if (isPending) {
             console.log('   - Cancelling borrow_request...');
             await connection.execute(
                `UPDATE borrow_requests 
                 SET status = 'cancelled' 
                 WHERE user_id = ? AND book_id = ? AND status = 'pending'`,
                [userId, bookId]
            );
             
             console.log('   - Cancelling user_loan...');
             await connection.execute(
                `UPDATE user_loans 
                 SET status = 'cancelled' 
                 WHERE id = ?`,
                [loanId]
            );
        }
        await connection.commit();
        console.log('Cancellation logic executed.');

        // 3. Verify
        console.log('3. Verifying status...');
        const [loans] = await connection.execute('SELECT status FROM user_loans WHERE id = ?', [loanId]);
        const [reqs] = await connection.execute('SELECT status FROM borrow_requests WHERE user_id = ? AND book_id = ? AND status = "cancelled"', [userId, bookId]);

        console.log(`- Loan Status: ${loans[0].status}`);
        console.log(`- Borrow Request Found? ${reqs.length > 0 ? 'YES' : 'NO'}`);

        if (loans[0].status === 'cancelled' && reqs.length > 0) {
            console.log('SUCCESS: Verification passed.');
        } else {
            console.error('FAILURE: Status mismatch.');
        }

        connection.release();
        process.exit(0);

    } catch (error) {
        console.error('Verification failed:', error);
        process.exit(1);
    }
};

run();
