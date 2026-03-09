import express from 'express';
import pool from '../../db.js';
import { logPaymentAction, getPaymentAuditLog } from '../../utils/auditLog.js';

const router = express.Router();

// Helper function to generate unique payment ID
const generatePaymentId = () => {
  const date = new Date();
  const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `PAY-${dateStr}-${random}`;
};

// GET /api/admin/payments/summary - Payment summary statistics
router.get('/summary', async (req, res) => {
  try {
    const connection = await pool.getConnection();

    // Total revenue
    const [revenueResult] = await connection.execute(
      "SELECT COALESCE(SUM(amount), 0) as total_revenue FROM payments WHERE payment_status = 'paid'"
    );

    // Total paid transactions
    const [paidResult] = await connection.execute(
      "SELECT COUNT(*) as total_paid FROM payments WHERE payment_status = 'paid'"
    );

    // Total failed transactions
    const [failedResult] = await connection.execute(
      "SELECT COUNT(*) as total_failed FROM payments WHERE payment_status = 'failed'"
    );

    // Total refunded transactions
    const [refundedResult] = await connection.execute(
      "SELECT COUNT(*) as total_refunded FROM payments WHERE payment_status = 'refunded'"
    );

    // Total paying members (unique users with paid status)
    const [membersResult] = await connection.execute(
      "SELECT COUNT(DISTINCT user_id) as total_paying_members FROM payments WHERE payment_status = 'paid'"
    );

    // Average transaction value
    const [avgResult] = await connection.execute(
      "SELECT COALESCE(AVG(amount), 0) as average_transaction FROM payments WHERE payment_status = 'paid'"
    );

    // Monthly revenue (current month)
    const [monthlyResult] = await connection.execute(
      `SELECT COALESCE(SUM(amount), 0) as monthly_revenue 
       FROM payments 
       WHERE payment_status = 'paid' 
       AND MONTH(created_at) = MONTH(CURRENT_DATE()) 
       AND YEAR(created_at) = YEAR(CURRENT_DATE())`
    );

    // Previous month revenue for comparison
    const [prevMonthResult] = await connection.execute(
      `SELECT COALESCE(SUM(amount), 0) as prev_monthly_revenue 
       FROM payments 
       WHERE payment_status = 'paid' 
       AND MONTH(created_at) = MONTH(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH))
       AND YEAR(created_at) = YEAR(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH))`
    );

    connection.release();

    const monthlyRevenue = parseFloat(monthlyResult[0].monthly_revenue);
    const prevMonthlyRevenue = parseFloat(prevMonthResult[0].prev_monthly_revenue);
    const monthlyChangePercent = prevMonthlyRevenue > 0 
      ? ((monthlyRevenue - prevMonthlyRevenue) / prevMonthlyRevenue) * 100 
      : 0;

    res.json({
      total_revenue: parseFloat(revenueResult[0].total_revenue),
      total_paid: paidResult[0].total_paid,
      total_failed: failedResult[0].total_failed,
      total_refunded: refundedResult[0].total_refunded,
      total_paying_members: membersResult[0].total_paying_members,
      average_transaction: parseFloat(avgResult[0].average_transaction),
      monthly_revenue: monthlyRevenue,
      monthly_change_percent: parseFloat(monthlyChangePercent.toFixed(2))
    });
  } catch (error) {
    console.error('Error fetching payment summary:', error);
    res.status(500).json({ message: 'Error fetching payment summary', error: error.message });
  }
});

// GET /api/admin/payments - Get all payments with filters and pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      payment_type,
      payment_status,
      payment_method,
      start_date,
      end_date,
      sort_by = 'created_at',
      sort_order = 'DESC'
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const validSortOrder = sort_order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    let whereConditions = [];
    let queryParams = [];

    // Search filter
    if (search) {
      whereConditions.push('(u.name LIKE ? OR u.email LIKE ? OR p.payment_id LIKE ?)');
      const searchTerm = `%${search}%`;
      queryParams.push(searchTerm, searchTerm, searchTerm);
    }

    // Payment type filter
    if (payment_type) {
      whereConditions.push('p.payment_type = ?');
      queryParams.push(payment_type);
    }

    // Payment status filter
    if (payment_status) {
      whereConditions.push('p.payment_status = ?');
      queryParams.push(payment_status);
    }

    // Payment method filter
    if (payment_method) {
      whereConditions.push('p.payment_method = ?');
      queryParams.push(payment_method);
    }

    // Date range filter
    if (start_date) {
      whereConditions.push('DATE(p.created_at) >= ?');
      queryParams.push(start_date);
    }

    if (end_date) {
      whereConditions.push('DATE(p.created_at) <= ?');
      queryParams.push(end_date);
    }

    const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

    // Get total count
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total 
       FROM payments p
       LEFT JOIN users u ON p.user_id = u.id
       ${whereClause}`,
      queryParams
    );

    const totalCount = countResult[0].total;

    // Get payments with pagination
    const [payments] = await pool.execute(
      `SELECT 
        p.*,
        u.name as member_name,
        u.email as member_email,
        u.member_id,
        b.title as book_title,
        b.author as book_author,
        b.cover_image as book_cover
       FROM payments p
       LEFT JOIN users u ON p.user_id = u.id
       LEFT JOIN books b ON p.book_id = b.id
       ${whereClause}
       ORDER BY p.${sort_by} ${validSortOrder}
       LIMIT ? OFFSET ?`,
      [...queryParams, parseInt(limit), offset]
    );

    res.json({
      payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        totalPages: Math.ceil(totalCount / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ message: 'Error fetching payments', error: error.message });
  }
});

// GET /api/admin/payments/:id - Get single payment details
router.get('/:id', async (req, res) => {
  try {
    const paymentId = req.params.id;

    const [payments] = await pool.execute(
      `SELECT 
        p.*,
        u.name as member_name,
        u.email as member_email,
        u.member_id,
        u.phone as member_phone,
        u.profile_image as member_profile_image,
        b.title as book_title,
        b.author as book_author,
        b.category as book_category,
        b.format as book_type,
        b.cover_image as book_cover,
        creator.name as created_by_name
       FROM payments p
       LEFT JOIN users u ON p.user_id = u.id
       LEFT JOIN books b ON p.book_id = b.id
       LEFT JOIN users creator ON p.created_by = creator.id
       WHERE p.id = ?`,
      [paymentId]
    );

    if (payments.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // Get audit log for this payment
    const auditLog = await getPaymentAuditLog(paymentId);

    res.json({ 
      payment: payments[0],
      audit_log: auditLog
    });
  } catch (error) {
    console.error('Error fetching payment details:', error);
    res.status(500).json({ message: 'Error fetching payment details', error: error.message });
  }
});

// POST /api/admin/payments - Create new payment
router.post('/', async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const adminId = req.query.userId || req.headers['x-user-id'];
    
    if (!adminId) {
      return res.status(400).json({ message: 'Admin ID required' });
    }

    const {
      user_id,
      book_id,
      payment_type,
      amount,
      currency = 'USD',
      payment_method,
      payment_status = 'paid',
      transaction_reference,
      payment_description,
      admin_notes,
      is_offline = false
    } = req.body;

    // Validate required fields
    if (!user_id || !payment_type || !amount || !payment_method) {
      return res.status(400).json({ 
        message: 'Missing required fields: user_id, payment_type, amount, payment_method' 
      });
    }

    // Verify user exists
    const [users] = await connection.execute('SELECT id FROM users WHERE id = ?', [user_id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify book exists if book_id provided
    if (book_id) {
      const [books] = await connection.execute('SELECT id FROM books WHERE id = ?', [book_id]);
      if (books.length === 0) {
        return res.status(404).json({ message: 'Book not found' });
      }
    }

    await connection.beginTransaction();

    const paymentId = generatePaymentId();
    const syncStatus = is_offline ? 'pending_sync' : 'synced';

    const [result] = await connection.execute(
      `INSERT INTO payments (
        payment_id, user_id, book_id, payment_type, amount, currency,
        payment_method, payment_status, transaction_reference,
        payment_description, admin_notes, is_offline, sync_status,
        created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        paymentId, user_id, book_id || null, payment_type, amount, currency,
        payment_method, payment_status, transaction_reference || null,
        payment_description || null, admin_notes || null, is_offline, syncStatus,
        adminId
      ]
    );

    // Log the action
    await logPaymentAction(result.insertId, adminId, 'CREATE', null, {
      payment_id: paymentId,
      amount,
      payment_type,
      payment_status
    }, req);

    await connection.commit();

    res.status(201).json({
      message: 'Payment created successfully',
      payment_id: result.insertId,
      payment_number: paymentId
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error creating payment:', error);
    res.status(500).json({ message: 'Error creating payment', error: error.message });
  } finally {
    connection.release();
  }
});

// PUT /api/admin/payments/:id - Update payment (admin notes and status only)
router.put('/:id', async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const adminId = req.query.userId || req.headers['x-user-id'];
    const paymentId = req.params.id;
    const { admin_notes, payment_status } = req.body;

    if (!adminId) {
      return res.status(400).json({ message: 'Admin ID required' });
    }

    // Get current payment
    const [currentPayment] = await connection.execute(
      'SELECT * FROM payments WHERE id = ?',
      [paymentId]
    );

    if (currentPayment.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    await connection.beginTransaction();

    const updates = [];
    const params = [];

    if (admin_notes !== undefined) {
      updates.push('admin_notes = ?');
      params.push(admin_notes);
    }

    if (payment_status !== undefined) {
      updates.push('payment_status = ?');
      params.push(payment_status);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    params.push(paymentId);

    await connection.execute(
      `UPDATE payments SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    // Log the action
    await logPaymentAction(paymentId, adminId, 'UPDATE', 
      { admin_notes: currentPayment[0].admin_notes, payment_status: currentPayment[0].payment_status },
      { admin_notes, payment_status },
      req
    );

    await connection.commit();

    res.json({ message: 'Payment updated successfully' });
  } catch (error) {
    await connection.rollback();
    console.error('Error updating payment:', error);
    res.status(500).json({ message: 'Error updating payment', error: error.message });
  } finally {
    connection.release();
  }
});

// POST /api/admin/payments/:id/refund - Refund a payment
router.post('/:id/refund', async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const adminId = req.query.userId || req.headers['x-user-id'];
    const paymentId = req.params.id;
    const { refund_reason } = req.body;

    if (!adminId) {
      return res.status(400).json({ message: 'Admin ID required' });
    }

    if (!refund_reason) {
      return res.status(400).json({ message: 'Refund reason is required' });
    }

    // Get current payment
    const [currentPayment] = await connection.execute(
      'SELECT * FROM payments WHERE id = ?',
      [paymentId]
    );

    if (currentPayment.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    if (currentPayment[0].payment_status !== 'paid') {
      return res.status(400).json({ message: 'Only paid payments can be refunded' });
    }

    await connection.beginTransaction();

    await connection.execute(
      `UPDATE payments 
       SET payment_status = 'refunded', refunded_at = NOW(), refund_reason = ?
       WHERE id = ?`,
      [refund_reason, paymentId]
    );

    // Log the action
    await logPaymentAction(paymentId, adminId, 'REFUND', 
      { payment_status: 'paid' },
      { payment_status: 'refunded', refund_reason },
      req
    );

    await connection.commit();

    res.json({ message: 'Payment refunded successfully' });
  } catch (error) {
    await connection.rollback();
    console.error('Error refunding payment:', error);
    res.status(500).json({ message: 'Error refunding payment', error: error.message });
  } finally {
    connection.release();
  }
});

// GET /api/admin/payments/analytics/revenue - Monthly revenue data
router.get('/analytics/revenue', async (req, res) => {
  try {
    const [monthlyRevenue] = await pool.execute(
      `SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COALESCE(SUM(amount), 0) as revenue
       FROM payments
       WHERE payment_status = 'paid'
       AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
       GROUP BY DATE_FORMAT(created_at, '%Y-%m')
       ORDER BY month ASC`
    );

    res.json({ monthly_revenue: monthlyRevenue });
  } catch (error) {
    console.error('Error fetching revenue analytics:', error);
    res.status(500).json({ message: 'Error fetching revenue analytics', error: error.message });
  }
});

// GET /api/admin/payments/analytics/distribution - Payment distributions
router.get('/analytics/distribution', async (req, res) => {
  try {
    // Payment status distribution
    const [statusDist] = await pool.execute(
      `SELECT payment_status as status, COUNT(*) as count
       FROM payments
       GROUP BY payment_status`
    );

    // Payment method distribution
    const [methodDist] = await pool.execute(
      `SELECT payment_method as method, COUNT(*) as count
       FROM payments
       GROUP BY payment_method`
    );

    // Payment type distribution
    const [typeDist] = await pool.execute(
      `SELECT payment_type as type, COUNT(*) as count
       FROM payments
       GROUP BY payment_type`
    );

    res.json({
      status_distribution: statusDist,
      method_distribution: methodDist,
      type_distribution: typeDist
    });
  } catch (error) {
    console.error('Error fetching distribution analytics:', error);
    res.status(500).json({ message: 'Error fetching distribution analytics', error: error.message });
  }
});

// GET /api/admin/payments/analytics/top-books - Top books by revenue
router.get('/analytics/top-books', async (req, res) => {
  try {
    const [topBooks] = await pool.execute(
      `SELECT 
        b.title,
        b.author,
        COUNT(p.id) as purchase_count,
        COALESCE(SUM(p.amount), 0) as total_revenue
       FROM payments p
       JOIN books b ON p.book_id = b.id
       WHERE p.payment_type = 'book_purchase' AND p.payment_status = 'paid'
       GROUP BY b.id, b.title, b.author
       ORDER BY total_revenue DESC
       LIMIT 10`
    );

    res.json({ top_books: topBooks });
  } catch (error) {
    console.error('Error fetching top books:', error);
    res.status(500).json({ message: 'Error fetching top books', error: error.message });
  }
});

// POST /api/admin/payments/sync - Sync offline payments
router.post('/sync', async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const adminId = req.query.userId || req.headers['x-user-id'];
    const { payments: offlinePayments } = req.body;

    if (!adminId) {
      return res.status(400).json({ message: 'Admin ID required' });
    }

    if (!Array.isArray(offlinePayments) || offlinePayments.length === 0) {
      return res.status(400).json({ message: 'No payments to sync' });
    }

    const results = [];

    for (const payment of offlinePayments) {
      try {
        await connection.beginTransaction();

        const paymentId = payment.payment_id || generatePaymentId();

        const [result] = await connection.execute(
          `INSERT INTO payments (
            payment_id, user_id, book_id, payment_type, amount, currency,
            payment_method, payment_status, transaction_reference,
            payment_description, admin_notes, is_offline, sync_status,
            synced_at, created_by
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
          [
            paymentId,
            payment.user_id,
            payment.book_id || null,
            payment.payment_type,
            payment.amount,
            payment.currency || 'USD',
            payment.payment_method,
            payment.payment_status || 'paid',
            payment.transaction_reference || null,
            payment.payment_description || null,
            payment.admin_notes || null,
            true,
            'synced',
            adminId
          ]
        );

        await logPaymentAction(result.insertId, adminId, 'SYNC', null, {
          payment_id: paymentId,
          amount: payment.amount
        }, req);

        await connection.commit();

        results.push({
          success: true,
          payment_id: paymentId,
          id: result.insertId
        });
      } catch (error) {
        await connection.rollback();
        results.push({
          success: false,
          error: error.message,
          payment: payment
        });
      }
    }

    res.json({
      message: 'Sync completed',
      results,
      total: offlinePayments.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length
    });
  } catch (error) {
    console.error('Error syncing payments:', error);
    res.status(500).json({ message: 'Error syncing payments', error: error.message });
  } finally {
    connection.release();
  }
});

export default router;
