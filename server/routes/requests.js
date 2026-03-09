import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/admin/requests - List all requests with filters
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type, startDate, endDate } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT br.*, u.name as member_name, u.email as member_email, b.title as book_title, b.author as book_author
      FROM borrow_requests br
      JOIN users u ON br.user_id = u.id
      JOIN books b ON br.book_id = b.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND br.status = ?';
      params.push(status);
    }

    if (type) {
      query += ' AND br.request_type = ?';
      params.push(type);
    }

    if (startDate) {
      query += ' AND br.request_date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND br.request_date <= ?';
      params.push(endDate);
    }

    query += ' ORDER BY br.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [requests] = await pool.execute(query, params);
    
    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM borrow_requests br WHERE 1=1';
    if (status) countQuery += ' AND status = ?';
    if (type) countQuery += ' AND request_type = ?';
    if (startDate) countQuery += ' AND request_date >= ?';
    if (endDate) countQuery += ' AND request_date <= ?';
    
    const countParams = params.slice(0, -2);
    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      requests,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching requests:', error);
    res.status(500).json({ message: 'Error fetching requests', error: error.message });
  }
});

// GET /api/admin/requests/:id - Get request details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [requests] = await pool.execute(`
      SELECT br.*, 
             u.name as member_name, u.email as member_email, u.phone as member_phone, u.member_id,
             b.title as book_title, b.author as book_author, b.isbn, b.category
      FROM borrow_requests br
      JOIN users u ON br.user_id = u.id
      JOIN books b ON br.book_id = b.id
      WHERE br.id = ?
    `, [id]);

    if (requests.length === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json(requests[0]);
  } catch (error) {
    console.error('Error fetching request details:', error);
    res.status(500).json({ message: 'Error fetching request details', error: error.message });
  }
});

// POST /api/admin/requests - Create new request
router.post('/', async (req, res) => {
  try {
    const { user_id, book_id, request_type, due_date, admin_notes } = req.body;

    if (!user_id || !book_id || !request_type) {
      return res.status(400).json({ message: 'user_id, book_id, and request_type are required' });
    }

    // Generate request_id
    const requestId = `REQ${Date.now()}`;

    // Check book availability
    const [books] = await pool.execute('SELECT available_copies FROM books WHERE id = ?', [book_id]);
    if (books.length === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (books[0].available_copies < 1) {
      return res.status(400).json({ message: 'Book not available' });
    }

    const [result] = await pool.execute(
      `INSERT INTO borrow_requests (request_id, user_id, book_id, request_type, due_date, admin_notes) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [requestId, user_id, book_id, request_type, due_date || null, admin_notes || null]
    );

    res.status(201).json({
      message: 'Request created successfully',
      request: { id: result.insertId, request_id: requestId }
    });
  } catch (error) {
    console.error('Error creating request:', error);
    res.status(500).json({ message: 'Error creating request', error: error.message });
  }
});

// PATCH /api/admin/requests/:id/approve - Approve request
router.patch('/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { admin_notes } = req.body;

    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();

      // Get request details
      const [requests] = await connection.execute(
        'SELECT * FROM borrow_requests WHERE id = ?',
        [id]
      );

      if (requests.length === 0) {
        await connection.rollback();
        return res.status(404).json({ message: 'Request not found' });
      }

      const request = requests[0];

      // Update request status
      await connection.execute(
        'UPDATE borrow_requests SET status = ?, admin_notes = ? WHERE id = ?',
        ['approved', admin_notes || null, id]
      );

      // Update book availability
      await connection.execute(
        'UPDATE books SET available_copies = available_copies - 1 WHERE id = ?',
        [request.book_id]
      );

      // Update user's borrowed books count
      await connection.execute(
        'UPDATE users SET borrowed_books_count = borrowed_books_count + 1 WHERE id = ?',
        [request.user_id]
      );

      // CRITICAL FIX: Update user_loans status to active
      await connection.execute(
        `UPDATE user_loans 
         SET status = 'active', 
             approved_date = CURRENT_TIMESTAMP 
         WHERE user_id = ? 
           AND book_id = ? 
           AND status = 'requested'`,
        [request.user_id, request.book_id]
      );

      await connection.commit();
      res.json({ message: 'Request approved successfully' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error approving request:', error);
    res.status(500).json({ message: 'Error approving request', error: error.message });
  }
});

// PATCH /api/admin/requests/:id/reject - Reject request
router.patch('/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { admin_notes } = req.body;

    const [result] = await pool.execute(
      'UPDATE borrow_requests SET status = ?, admin_notes = ? WHERE id = ?',
      ['rejected', admin_notes || null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json({ message: 'Request rejected successfully' });

    // CRITICAL FIX: Sync Reject to user_loans
    try {
        const [reqs] = await pool.execute('SELECT user_id, book_id FROM borrow_requests WHERE id = ?', [id]);
        if (reqs.length > 0) {
             await pool.execute(
                `UPDATE user_loans 
                 SET status = 'rejected' 
                 WHERE user_id = ? AND book_id = ? AND status = 'requested'`,
                [reqs[0].user_id, reqs[0].book_id]
             );
        }
    } catch (err) {
        console.error('Failed to sync reject status to user_loans:', err);
    }
    
    // CRITICAL FIX: Sync Reject to user_loans
    // We do this asynchronously or in a separate transaction if needed, but here a simple execute is fine
    // Note: Ideally we should use a transaction for consistency, but for this patch we'll just fire it.
    try {
        // Fetch request details first to get user_id/book_id if not passed, 
        // BUT we only have ID here. 
        // Let's rely on finding the linked loan via subquery or similar.
        // Actually, let's just do a blind update for the loan linked to this request if possible.
        // But we don't have the book_id easily without querying.
        // Let's query the request first.
        const [reqs] = await pool.execute('SELECT user_id, book_id FROM borrow_requests WHERE id = ?', [id]);
        if (reqs.length > 0) {
             await pool.execute(
                `UPDATE user_loans 
                 SET status = 'rejected' 
                 WHERE user_id = ? AND book_id = ? AND status = 'requested'`,
                [reqs[0].user_id, reqs[0].book_id]
             );
        }
    } catch (err) {
        console.error('Failed to sync reject status to user_layout:', err);
    }
  } catch (error) {
    console.error('Error rejecting request:', error);
    res.status(500).json({ message: 'Error rejecting request', error: error.message });
  }
});

// PATCH /api/admin/requests/:id/complete - Mark as completed
router.patch('/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    const { return_date } = req.body;

    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();

      // Get request details
      const [requests] = await connection.execute(
        'SELECT * FROM borrow_requests WHERE id = ?',
        [id]
      );

      if (requests.length === 0) {
        await connection.rollback();
        return res.status(404).json({ message: 'Request not found' });
      }

      const request = requests[0];

      // Update request status
      await connection.execute(
        'UPDATE borrow_requests SET status = ?, return_date = ? WHERE id = ?',
        ['completed', return_date || new Date(), id]
      );

      // Update book availability
      await connection.execute(
        'UPDATE books SET available_copies = available_copies + 1 WHERE id = ?',
        [request.book_id]
      );

      // Update user's borrowed books count
      await connection.execute(
        'UPDATE users SET borrowed_books_count = borrowed_books_count - 1 WHERE id = ?',
        [request.user_id]
      );

      // CRITICAL FIX: Update user_loans status to returned
      await connection.execute(
        `UPDATE user_loans 
         SET status = 'returned', 
             return_date = ? 
         WHERE user_id = ? 
           AND book_id = ? 
           AND status IN ('active', 'overdue', 'due Soon')`,
        [return_date || new Date(), request.user_id, request.book_id]
      );

      await connection.commit();
      res.json({ message: 'Request marked as completed successfully' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error completing request:', error);
    res.status(500).json({ message: 'Error completing request', error: error.message });
  }
});

export default router;
