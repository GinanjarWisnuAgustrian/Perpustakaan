import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/admin/issues - List all issues
router.get('/', async (req, res) => {
  try {
    const { status, severity, type } = req.query;
    
    let query = `
      SELECT i.*, u.name as member_name, b.title as book_title
      FROM issues i
      LEFT JOIN users u ON i.user_id = u.id
      LEFT JOIN books b ON i.book_id = b.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND i.status = ?';
      params.push(status);
    }

    if (severity) {
      query += ' AND i.severity = ?';
      params.push(severity);
    }

    if (type) {
      query += ' AND i.issue_type = ?';
      params.push(type);
    }

    query += ' ORDER BY i.created_at DESC';

    const [issues] = await pool.execute(query, params);

    res.json({ issues });
  } catch (error) {
    console.error('Error fetching issues:', error);
    res.status(500).json({ message: 'Error fetching issues', error: error.message });
  }
});

// PATCH /api/admin/issues/:id/resolve - Resolve an issue
router.patch('/:id/resolve', async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      'UPDATE issues SET status = ?, resolved_at = NOW() WHERE id = ?',
      ['resolved', id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    res.json({ message: 'Issue resolved successfully' });
  } catch (error) {
    console.error('Error resolving issue:', error);
    res.status(500).json({ message: 'Error resolving issue', error: error.message });
  }
});

export default router;
