import pool from './db.js';

const run = async () => {
    try {
        const connection = await pool.getConnection();
        const userId = 1; 
        const bookId = 1; 

        console.log('Testing Borrowing Request...');
        
        // Mock Payload from Marketplace.tsx
        const payload = {
            books: [{ bookId: bookId, duration: 14 }],
            pickupDate: new Date().toISOString().split('T')[0]
        };
        console.log('Payload:', JSON.stringify(payload, null, 2));

        // Logic from POST /request in loans.js
        console.log('Simulating Backend Logic...');
        
        const { books, pickupDate } = payload;
        
        // 1. Validation
        if (!books || !Array.isArray(books) || books.length === 0) throw new Error('At least one book required');
        if (!pickupDate) throw new Error('Pickup date required');

        // 2. Transact
        await connection.beginTransaction();

        // Check Book
        const [bookCheck] = await connection.execute(
            'SELECT id, title, available_copies FROM books WHERE id = ?',
            [bookId]
        );
        if (bookCheck.length === 0) throw new Error('Book not found');
        if (bookCheck[0].available_copies <= 0) throw new Error('Book not available');

        console.log(`Book "${bookCheck[0].title}" is available.`);

        // Create Loan
        const [loanResult] = await connection.execute(
            `INSERT INTO user_loans (user_id, book_id, pickup_date, duration_days, status) 
             VALUES (?, ?, ?, ?, 'requested')`,
            [userId, bookId, pickupDate, 14]
        );
        console.log('User Loan Created:', loanResult.insertId);

        // Create Admin Request
        const requestId = `REQ-TEST-${Date.now()}`;
        const dueDate = new Date(pickupDate);
        dueDate.setDate(dueDate.getDate() + 14);

        await connection.execute(
            `INSERT INTO borrow_requests (
              request_id, user_id, book_id, request_type, status, request_date, due_date
            ) VALUES (?, ?, ?, 'borrow', 'pending', CURRENT_TIMESTAMP, ?)`,
            [requestId, userId, bookId, dueDate.toISOString().split('T')[0]]
        );
        console.log('Borrow Request Created:', requestId);

        await connection.rollback(); // Don't actually keep it
        console.log('SUCCESS: Logic appears correct. Issue might be in network or params handling.');
        
        connection.release();
        process.exit(0);

    } catch (error) {
        console.error('Test Failed:', error);
        process.exit(1);
    }
};

run();
