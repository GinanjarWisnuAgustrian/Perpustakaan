import pool from './db.js';

async function testManualInserts() {
  console.log('Testing Manual Inserts...');
  const connection = await pool.getConnection();
  try {
    const userId = 1; 
    const bookId = 2; // Assuming book 2 exists

    // Test 1: Insert into user_loans
    console.log('Attempting insert into user_loans...');
    try {
        await connection.query(
            `INSERT INTO user_loans (user_id, book_id, pickup_date, duration_days, status) 
             VALUES (?, ?, '2025-01-01', 14, 'requested')`,
            [userId, bookId]
        );
        console.log('✅ Insert into user_loans succeeded.');
    } catch (e) {
        console.error('❌ Insert into user_loans failed:', e.message);
    }

    // Test 2: Insert into borrow_requests
    console.log('Attempting insert into borrow_requests...');
    try {
        const requestId = `REQ-TEST-${Date.now()}`;
        await connection.query(
            `INSERT INTO borrow_requests (
              request_id, user_id, book_id, request_type, status
            ) VALUES (?, ?, ?, 'borrow', 'pending')`,
            [requestId, userId, bookId]
        );
        console.log('✅ Insert into borrow_requests succeeded.');
    } catch (e) {
        console.error('❌ Insert into borrow_requests failed:', e.message);
    }

  } catch (error) {
    console.error('Setup failed:', error);
  } finally {
    connection.release();
    process.exit(0);
  }
}

testManualInserts();
