import express from 'express';
import pool from '../db.js';

const router = express.Router();

// POST create loan request (borrowing bag submission)
router.post('/request', async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const userId = req.query.userId || req.headers['x-user-id'];
    const { books, pickupDate } = req.body; // books is array of { bookId, duration }

    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    if (!books || !Array.isArray(books) || books.length === 0) {
      return res.status(400).json({ message: 'At least one book required' });
    }

    if (!pickupDate) {
      return res.status(400).json({ message: 'Pickup date required' });
    }

    await connection.beginTransaction();

    const loanIds = [];
    const requestIds = [];

    // Get user details for borrow_requests table
    const [users] = await connection.execute(
      'SELECT name, email, member_id FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'User not found' });
    }

    const user = users[0];

    for (const { bookId, duration } of books) {
      // Check book availability
      const [bookCheck] = await connection.execute(
        'SELECT id, title, author, isbn, category, available_copies FROM books WHERE id = ?',
        [bookId]
      );

      if (bookCheck.length === 0) {
        await connection.rollback();
        return res.status(404).json({ message: `Book ID ${bookId} not found` });
      }

      const book = bookCheck[0];

      if (book.available_copies <= 0) {
        await connection.rollback();
        return res.status(400).json({ 
          message: `Book "${book.title}" is not available for borrowing` 
        });
      }

      // Create loan request in user_loans table
      const [loanResult] = await connection.execute(
        `INSERT INTO user_loans (user_id, book_id, pickup_date, duration_days, status) 
         VALUES (?, ?, ?, ?, 'requested')`,
        [userId, bookId, pickupDate, duration || 14]
      );

      loanIds.push(loanResult.insertId);

      // ALSO create entry in borrow_requests table for admin panel
      // Generate request_id
      const requestId = `REQ-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
      
      // Calculate due date (pickup date + duration)
      const dueDate = new Date(pickupDate);
      dueDate.setDate(dueDate.getDate() + (duration || 14));

      const [requestResult] = await connection.execute(
        `INSERT INTO borrow_requests (
          request_id, user_id, book_id, request_type, status, request_date, due_date
        ) VALUES (?, ?, ?, 'borrow', 'pending', CURRENT_TIMESTAMP, ?)`,
        [requestId, userId, bookId, dueDate.toISOString().split('T')[0]]
      );

      requestIds.push(requestResult.insertId);
    }

    await connection.commit();

    res.status(201).json({
      message: 'Loan request submitted successfully',
      loanIds,
      requestIds,
      totalBooks: books.length
    });
  } catch (error) {
    await connection.rollback();
    console.error('Create loan request error:', error);
    res.status(500).json({ message: 'Error creating loan request', error: error.message });
  } finally {
    connection.release();
  }
});

// GET user's active loans
router.get('/', async (req, res) => {
  try {
    const userId = req.query.userId || req.headers['x-user-id'];

    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    const [loans] = await pool.execute(
      `SELECT 
        ul.*,
        b.title, b.author, b.cover_image, b.isbn
      FROM user_loans ul
      JOIN books b ON ul.book_id = b.id
      WHERE ul.user_id = ? AND ul.status IN ('requested', 'active')
      ORDER BY ul.request_date DESC`,
      [userId]
    );

    res.json({ loans });
  } catch (error) {
    console.error('Get active loans error:', error);
    res.status(500).json({ message: 'Error fetching active loans', error: error.message });
  }
});

// GET user's loan history
router.get('/history', async (req, res) => {
  try {
    const userId = req.query.userId || req.headers['x-user-id'];

    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    const [loans] = await pool.execute(
      `SELECT 
        ul.*,
        b.title, b.author, b.cover_image, b.isbn
      FROM user_loans ul
      JOIN books b ON ul.book_id = b.id
      WHERE ul.user_id = ? AND ul.status IN ('returned', 'overdue')
      ORDER BY ul.return_date DESC, ul.request_date DESC`,
      [userId]
    );

    res.json({ history: loans });
  } catch (error) {
    console.error('Get loan history error:', error);
    res.status(500).json({ message: 'Error fetching loan history', error: error.message });
  }
});

// POST request return for active loan
router.post('/:id/return-request', async (req, res) => {
  try {
    const userId = req.query.userId || req.headers['x-user-id'];
    const loanId = req.params.id;

    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    // Verify loan belongs to user and is active
    const [loans] = await pool.execute(
      'SELECT id, status FROM user_loans WHERE id = ? AND user_id = ?',
      [loanId, userId]
    );

    if (loans.length === 0) {
      return res.status(404).json({ message: 'Loan not found' });
    }

    if (loans[0].status !== 'active') {
      return res.status(400).json({ message: 'Only active loans can request return' });
    }

    await pool.execute(
      'UPDATE user_loans SET return_requested = TRUE, notes = ? WHERE id = ?',
      ['User requested return', loanId]
    );

    res.json({ message: 'Return request submitted successfully' });
  } catch (error) {
    console.error('Request return error:', error);
    res.status(500).json({ message: 'Error requesting return', error: error.message });
  }
});

// PATCH approve loan (admin only)
router.patch('/:id/approve', async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const loanId = req.params.id;

    // Get loan details
    const [loans] = await connection.execute(
      'SELECT * FROM user_loans WHERE id = ?',
      [loanId]
    );

    if (loans.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Loan not found' });
    }

    const loan = loans[0];

    if (loan.status !== 'requested') {
      await connection.rollback();
      return res.status(400).json({ message: 'Only requested loans can be approved' });
    }

    // Update book availability
    await connection.execute(
      'UPDATE books SET available_copies = available_copies - 1 WHERE id = ? AND available_copies > 0',
      [loan.book_id]
    );

    // Update loan status
    await connection.execute(
      'UPDATE user_loans SET status = ?, approved_date = CURRENT_TIMESTAMP WHERE id = ?',
      ['active', loanId]
    );

    await connection.commit();

    res.json({ message: 'Loan approved successfully' });
  } catch (error) {
    await connection.rollback();
    console.error('Approve loan error:', error);
    res.status(500).json({ message: 'Error approving loan', error: error.message });
  } finally {
    connection.release();
  }
});

// DELETE clear loan history (completed/rejected/returned only)
router.delete('/history', async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const userId = req.query.userId || req.headers['x-user-id'];

    if (!userId) {
      connection.release();
      return res.status(400).json({ message: 'User ID required' });
    }

    await connection.beginTransaction();

    // 1. Get IDs of loans to delete (completed/rejected/returned)
    // We only delete from user_loans if it's in final state.
    // Actually, for history we want to wipe the record mostly.
    
    // Delete from borrow_requests (where status is final)
    await connection.execute(
      `DELETE FROM borrow_requests 
       WHERE user_id = ? AND status IN ('completed', 'rejected', 'cancelled')`,
      [userId]
    );

    // Delete from user_loans (where status is final or historical)
    await connection.execute(
      `DELETE FROM user_loans 
       WHERE user_id = ? AND status IN ('returned', 'cancelled', 'rejected', 'overdue', 'lost', 'damaged')`,
      [userId]
    );

    await connection.commit();
    res.json({ message: 'History cleared successfully' });

  } catch (error) {
    await connection.rollback();
    console.error('Clear history error:', error);
    res.status(500).json({ message: 'Error clearing history', error: error.message });
  } finally {
    connection.release();
  }
});

// DELETE single loan request
router.delete('/:id', async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const userId = req.query.userId || req.headers['x-user-id'];
    const loanId = req.params.id;

    if (!userId) {
      connection.release();
      return res.status(400).json({ message: 'User ID required' });
    }

    await connection.beginTransaction();

    // 1. Get loan details to find related book/request
    const [loans] = await connection.execute(
      'SELECT status, book_id, request_date FROM user_loans WHERE id = ? AND user_id = ?',
      [loanId, userId]
    );

    if (loans.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({ message: 'Loan request not found' });
    }

    const loan = loans[0];
    const loanStatus = loan.status.toLowerCase();
    
    // Allow deleting 'requested' (pending), or history items
    const allowedStatuses = ['requested', 'returned', 'rejected', 'cancelled', 'overdue', 'lost', 'damaged'];
    
    // STRICT CHECK: If it's active/approved, do not allow delete unless it's an admin override (which this isn't)
    if (loanStatus === 'active' || loanStatus === 'approved') {
       await connection.rollback();
       connection.release();
       return res.status(400).json({ message: 'Cannot delete an active loan. Please return the book first.' });
    }

    // 2. Handle Cancellation vs Deletion
    const isPending = loanStatus === 'requested';

    if (isPending) {
        // SOFT DELETE: Mark as confirmed cancelled
        
        // A. Cancel related borrow_request
        await connection.execute(
            `UPDATE borrow_requests 
             SET status = 'cancelled' 
             WHERE user_id = ? AND book_id = ? AND status = 'pending'`,
            [userId, loan.book_id]
        );

        // B. Cancel user_loan
        await connection.execute(
            `UPDATE user_loans 
             SET status = 'cancelled' 
             WHERE id = ?`,
            [loanId]
        );

        await connection.commit();
        return res.json({ message: 'Request cancelled successfully', status: 'cancelled' });
    }

    // 3. Delete from user_loans (For history items only)
    await connection.execute(
      'DELETE FROM user_loans WHERE id = ?',
      [loanId]
    );

    await connection.commit();
    res.json({ message: 'Request deleted successfully' });

  } catch (error) {
    await connection.rollback();
    console.error('Delete loan error:', error);
    res.status(500).json({ message: 'Error deleting loan', error: error.message });
  } finally {
    connection.release();
  }
});

export default router;
