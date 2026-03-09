import pool from '../db.js';

const run = async () => {
    try {
        const connection = await pool.getConnection();
        const userId = 1; 
        const bookId = 1; 

        console.log('1. Setup: Create a pending request...');
        // Clean up
        await connection.execute(`DELETE FROM user_loans WHERE user_id = ? AND book_id = ?`, [userId, bookId]);
        await connection.execute(`DELETE FROM borrow_requests WHERE user_id = ? AND book_id = ?`, [userId, bookId]);

        // Create User Loan (Requested)
        const [lRes] = await connection.execute(
            `INSERT INTO user_loans (user_id, book_id, pickup_date, duration_days, status) VALUES (?, ?, NOW(), 14, 'requested')`,
            [userId, bookId]
        );
        const loanId = lRes.insertId;

        // Create Admin Request (Pending)
        const [rRes] = await connection.execute(
            `INSERT INTO borrow_requests (request_id, user_id, book_id, request_type, status) VALUES (?, ?, ?, 'borrow', 'pending')`,
            [`REQ-${Date.now()}`, userId, bookId]
        );
        const requestId = rRes.insertId;

        console.log(`Created Loan ID: ${loanId}, Request ID: ${requestId}`);

        // 2. Simulate Admin APPROVE (The current broken logic)
        console.log('2. Simulating Admin APPROVE (Current Logic)...');
        // This is what the current route does (updates borrow_requests ONLY)
        await connection.execute(
            'UPDATE borrow_requests SET status = ? WHERE id = ?',
            ['approved', requestId]
        );

        // 3. Check User Loan Status
        const [loans] = await connection.execute('SELECT status FROM user_loans WHERE id = ?', [loanId]);
        const userStatus = loans[0].status;
        console.log(`User Loan Status after Admin Approval: ${userStatus}`);

        if (userStatus === 'requested') {
            console.error('FAILURE: User Loan is still "requested" even though Admin approved it!');
        } else if (userStatus === 'active' || userStatus === 'approved') {
             console.log('SUCCESS: User Loan updated.');
        } else {
            console.log(`Unknown status: ${userStatus}`);
        }

        connection.release();
        process.exit(0);
    } catch (error) {
        console.error('Test failed:', error);
        process.exit(1);
    }
};

run();
