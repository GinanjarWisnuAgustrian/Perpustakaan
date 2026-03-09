import express from 'express';
import pool from '../db.js';

const router = express.Router();

// POST process payment for digital book
// POST process payment for digital book
router.post('/process', async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const userId = req.query.userId || req.headers['x-user-id'];
    const {
      bookId,
      amount,
      paymentMethod,
      cardNumber,
      billingAddress
    } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    if (!bookId || !amount || !paymentMethod) {
      return res.status(400).json({ message: 'Book ID, amount, and payment method required' });
    }

    // Verify book exists and is digital
    const [books] = await connection.execute(
      'SELECT id, title, format FROM books WHERE id = ?',
      [bookId]
    );

    if (books.length === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (books[0].format !== 'digital') {
      return res.status(400).json({ message: 'Only digital books can be purchased' });
    }

    await connection.beginTransaction();

    // Get last 4 digits of card (if provided)
    const cardLastFour = cardNumber ? cardNumber.slice(-4) : null;

    // Generate transaction reference
    const transactionReference = `TXN-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
    
    // Generate unique payment ID
    const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    const paymentId = `PAY-${dateStr}-${random}`;

    // Create payment record with correct schema columns
    const [result] = await connection.execute(
      `INSERT INTO payments (
        payment_id, user_id, book_id, payment_type, amount, currency,
        payment_method, payment_status, transaction_reference, card_last_four,
        billing_address, is_offline, sync_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        paymentId,
        userId,
        bookId,
        'book_purchase',
        amount,
        'USD',
        paymentMethod,
        'paid', // Assuming instant success for digital purchase
        transactionReference,
        cardLastFour,
        billingAddress ? JSON.stringify(billingAddress) : null,
        false, // is_offline
        'synced' // sync_status
      ]
    );

    // If using audit log, we should log it here too, but let's keep it simple for user API for now.
    // Ideally we'd import logPaymentAction from utils/auditLog.js if we want admin visibility actions,
    // but usually user actions are just recorded as payments.

    await connection.commit();

    res.status(201).json({
      message: 'Payment processed successfully',
      paymentId: result.insertId,
      paymentNumber: paymentId,
      transactionReference,
      status: 'paid',
      book: {
        id: books[0].id,
        title: books[0].title
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('Process payment error:', error);
    res.status(500).json({ message: 'Error processing payment', error: error.message });
  } finally {
    connection.release();
  }
});

// GET user's payment history
router.get('/', async (req, res) => {
  try {
    const userId = req.query.userId || req.headers['x-user-id'];

    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    const [payments] = await pool.execute(
      `SELECT 
        p.*,
        b.title, b.author, b.cover_image
      FROM payments p
      JOIN books b ON p.book_id = b.id
      WHERE p.user_id = ?
      ORDER BY p.created_at DESC`,
      [userId]
    );

    res.json({ payments });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ message: 'Error fetching payments', error: error.message });
  }
});

// GET single payment details
router.get('/:id', async (req, res) => {
  try {
    const userId = req.query.userId || req.headers['x-user-id'];
    const paymentId = req.params.id;

    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    const [payments] = await pool.execute(
      `SELECT 
        p.*,
        b.title, b.author, b.cover_image, b.format
      FROM payments p
      JOIN books b ON p.book_id = b.id
      WHERE p.id = ? AND p.user_id = ?`,
      [paymentId, userId]
    );

    if (payments.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.json({ payment: payments[0] });
  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({ message: 'Error fetching payment', error: error.message });
  }
});

export default router;
