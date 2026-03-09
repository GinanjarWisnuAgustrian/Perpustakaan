import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/admin/members - List all members with pagination and filters
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, role, status, search } = req.query;
    const offset = (page - 1) * limit;
    
    let query = 'SELECT id, member_id, name, email, phone, role, account_status, borrowed_books_count, created_at, last_login FROM users WHERE 1=1';
    const params = [];

    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }

    if (status) {
      query += ' AND account_status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ? OR member_id LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [members] = await pool.execute(query, params);
    
    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    if (role) countQuery += ' AND role = ?';
    if (status) countQuery += ' AND account_status = ?';
    if (search) countQuery += ' AND (name LIKE ? OR email LIKE ? OR member_id LIKE ?)';
    
    const countParams = params.slice(0, -2); // Remove limit and offset
    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      members,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching members:', error);
    res.status(500).json({ message: 'Error fetching members', error: error.message });
  }
});

// GET /api/admin/members/:id - Get member details with activity
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get member info
    const [members] = await pool.execute(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );

    if (members.length === 0) {
      return res.status(404).json({ message: 'Member not found' });
    }

    const member = members[0];

    // Get borrowed books
    const [borrowedBooks] = await pool.execute(`
      SELECT br.*, b.title, b.author, b.isbn
      FROM borrow_requests br
      JOIN books b ON br.book_id = b.id
      WHERE br.user_id = ? AND br.status IN ('approved', 'pending')
      ORDER BY br.created_at DESC
    `, [id]);

    // Get borrow history
    const [history] = await pool.execute(`
      SELECT br.*, b.title, b.author
      FROM borrow_requests br
      JOIN books b ON br.book_id = b.id
      WHERE br.user_id = ?
      ORDER BY br.created_at DESC
      LIMIT 20
    `, [id]);

    res.json({
      member,
      borrowed_books: borrowedBooks,
      history
    });
  } catch (error) {
    console.error('Error fetching member details:', error);
    res.status(500).json({ message: 'Error fetching member details', error: error.message });
  }
});

// POST /api/admin/members - Add new member
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, username, password, role, department, membership_type } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    // Check if email exists
    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    // Hash password
    const bcrypt = await import('bcrypt');
    const hashedPassword = await bcrypt.default.hash(password, 10);

    // Generate member_id
    const [maxId] = await pool.execute('SELECT MAX(id) as max_id FROM users');
    const nextId = (maxId[0].max_id || 0) + 1;
    const memberId = `MEM${String(nextId).padStart(6, '0')}`;

    const [result] = await pool.execute(
      `INSERT INTO users (member_id, name, email, phone, username, password, role, department, membership_type, account_status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [memberId, name, email, phone || null, username || null, hashedPassword, role || 'user', department || null, membership_type || 'Standard']
    );

    res.status(201).json({
      message: 'Member created successfully',
      member: { id: result.insertId, member_id: memberId, name, email, role: role || 'user' }
    });
  } catch (error) {
    console.error('Error creating member:', error);
    res.status(500).json({ message: 'Error creating member', error: error.message });
  }
});

// PUT /api/admin/members/:id - Update member
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, username, department, membership_type, role } = req.body;

    const [result] = await pool.execute(
      `UPDATE users SET name = ?, email = ?, phone = ?, username = ?, department = ?, membership_type = ?, role = ? 
       WHERE id = ?`,
      [name, email, phone, username, department, membership_type, role, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Member not found' });
    }

    res.json({ message: 'Member updated successfully' });
  } catch (error) {
    console.error('Error updating member:', error);
    res.status(500).json({ message: 'Error updating member', error: error.message });
  }
});

// PATCH /api/admin/members/:id/status - Suspend/Activate account
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be active or suspended' });
    }

    const [result] = await pool.execute(
      'UPDATE users SET account_status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Member not found' });
    }

    res.json({ message: `Member ${status === 'active' ? 'activated' : 'suspended'} successfully` });
  } catch (error) {
    console.error('Error updating member status:', error);
    res.status(500).json({ message: 'Error updating member status', error: error.message });
  }
});

// DELETE /api/admin/members/:id - Delete member
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Member not found' });
    }

    res.json({ message: 'Member deleted successfully' });
  } catch (error) {
    console.error('Error deleting member:', error);
    res.status(500).json({ message: 'Error deleting member', error: error.message });
  }
});

// GET /api/admin/members/stats - Member statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const [totalResult] = await pool.execute('SELECT COUNT(*) as total FROM users');
    const [activeResult] = await pool.execute("SELECT COUNT(*) as active FROM users WHERE account_status = 'active'");
    const [suspendedResult] = await pool.execute("SELECT COUNT(*) as suspended FROM users WHERE account_status = 'suspended'");
    const [roleStats] = await pool.execute("SELECT role, COUNT(*) as count FROM users GROUP BY role");

    res.json({
      total: totalResult[0].total,
      active: activeResult[0].active,
      suspended: suspendedResult[0].suspended,
      by_role: roleStats
    });
  } catch (error) {
    console.error('Error fetching member stats:', error);
    res.status(500).json({ message: 'Error fetching member stats', error: error.message });
  }
});

export default router;
