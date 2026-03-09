// server/verify-delete-full.js
import pool from './db.js';

async function verifyDeleteFull() {
  const userId = 1; 
  const bookId = 1; // Assuming book 1 exists

  console.log('--- STARTING DELETE VERIFICATION ---');

  try {
    const connection = await pool.getConnection();

    // 1. Create a dummy request
    console.log('1. Creating dummy loan/request...');
    const pickupDate = new Date().toISOString().split('T')[0];
    
    // Create in user_loans
    const [loanRes] = await connection.execute(
        `INSERT INTO user_loans (user_id, book_id, pickup_date, duration_days, status) 
         VALUES (?, ?, ?, ?, 'requested')`,
        [userId, bookId, pickupDate, 14]
    );
    const loanId = loanRes.insertId;

    // Create in borrow_requests
    const requestId = `REQ-TEST-${Date.now()}`;
    await connection.execute(
        `INSERT INTO borrow_requests (request_id, user_id, book_id, request_type, status, request_date) 
         VALUES (?, ?, ?, 'borrow', 'pending', NOW())`,
        [requestId, userId, bookId]
    );

    console.log(`   CREATED: LoanID=${loanId}, RequestID=${requestId}`);

    // 2. Verify they exist
    const [loans1] = await connection.execute('SELECT * FROM user_loans WHERE id = ?', [loanId]);
    const [reqs1] = await connection.execute('SELECT * FROM borrow_requests WHERE user_id = ? AND book_id = ? AND status = "pending"', [userId, bookId]);

    console.log(`   VERIFY EXIST: Loans Found=${loans1.length}, Requests Found=${reqs1.length}`);
    if (loans1.length === 0 || reqs1.length === 0) throw new Error("Setup failed - records not found");

    connection.release(); // Release for the API call to pick it up or use same pool

    // 3. Call the DELETE API
    console.log('2. Calling DELETE API...');
    const response = await fetch(`http://localhost:3000/api/user/loans/${loanId}?userId=${userId}`, {
        method: 'DELETE'
    });
    
    const text = await response.text();
    console.log(`   API Response: ${response.status} ${text}`);

    // 4. Verify they are GONE
    console.log('3. Verifying Deletion...');
    const [loans2] = await pool.execute('SELECT * FROM user_loans WHERE id = ?', [loanId]);
    
    // Note: This might retrieve 0 if we deleted correctly. 
    // And borrow_requests might have had multiple logic, but we expect at least one to be gone or count decreased.
    const [reqs2] = await pool.execute('SELECT * FROM borrow_requests WHERE user_id = ? AND book_id = ? AND status = "pending"', [userId, bookId]);

    console.log(`   Final check: Loan Exists=${loans2.length > 0}, Pending Requests Count=${reqs2.length}`);

    if (loans2.length === 0 && reqs2.length < reqs1.length) {
        console.log('SUCCESS: Loan deleted and Request count decreased!');
    } else {
        console.error('FAILURE: Records still exist or request not removed.');
        console.log('Loans:', loans2);
        console.log('Requests:', reqs2);
    }
    
    process.exit(0);

  } catch (err) {
    console.error('ERROR:', err);
    process.exit(1);
  }
}

verifyDeleteFull();
