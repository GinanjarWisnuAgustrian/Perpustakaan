import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/admin/dashboard/stats - All statistics
router.get('/stats', async (req, res) => {
  try {
    // Total books
    const [booksResult] = await pool.execute('SELECT COUNT(*) as total FROM books');
    const totalBooks = booksResult[0].total;

    // Total members
    const [membersResult] = await pool.execute('SELECT COUNT(*) as total FROM users');
    const totalMembers = membersResult[0].total;

    // Total requests (pending)
    const [requestsResult] = await pool.execute("SELECT COUNT(*) as total FROM borrow_requests WHERE status = 'pending'");
    const totalRequests = requestsResult[0].total;

    // Total issues (open)
    const [issuesResult] = await pool.execute("SELECT COUNT(*) as total FROM issues WHERE status = 'open'");
    const totalIssues = issuesResult[0].total;

    res.json({
      books: totalBooks,
      members: totalMembers,
      requests: totalRequests,
      issues: totalIssues
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Error fetching dashboard stats', error: error.message });
  }
});

// GET /api/admin/dashboard/charts - Chart data
router.get('/charts', async (req, res) => {
  try {
    // Books distribution by section
    const [booksDistribution] = await pool.execute(`
      SELECT section, COUNT(*) as count
      FROM books
      GROUP BY section
    `);

    // Requests status overview
    const [requestsStatus] = await pool.execute(`
      SELECT status, COUNT(*) as count
      FROM borrow_requests
      GROUP BY status
    `);

    // Monthly activity (last 6 months)
    const [monthlyActivity] = await pool.execute(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as count
      FROM borrow_requests
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month
    `);

    res.json({
      books_distribution: booksDistribution,
      requests_status: requestsStatus,
      monthly_activity: monthlyActivity
    });
  } catch (error) {
    console.error('Error fetching chart data:', error);
    res.status(500).json({ message: 'Error fetching chart data', error: error.message });
  }
});

// GET /api/admin/dashboard/recent - Recent activity
router.get('/recent', async (req, res) => {
  try {
    // Recently added books
    const [recentBooks] = await pool.execute(`
      SELECT id, title, author, created_at
      FROM books
      ORDER BY created_at DESC
      LIMIT 5
    `);

    // Latest member registrations
    const [recentMembers] = await pool.execute(`
      SELECT id, member_id, name, email, created_at
      FROM users
      ORDER BY created_at DESC
      LIMIT 5
    `);

    // Recent requests
    const [recentRequests] = await pool.execute(`
      SELECT br.id, br.request_id, br.status, br.created_at, u.name as member_name, b.title as book_title
      FROM borrow_requests br
      JOIN users u ON br.user_id = u.id
      JOIN books b ON br.book_id = b.id
      ORDER BY br.created_at DESC
      LIMIT 5
    `);

    // Latest issues
    const [recentIssues] = await pool.execute(`
      SELECT i.id, i.issue_type, i.severity, i.created_at, u.name as member_name
      FROM issues i
      LEFT JOIN users u ON i.user_id = u.id
      WHERE i.status = 'open'
      ORDER BY i.created_at DESC
      LIMIT 5
    `);

    res.json({
      recent_books: recentBooks,
      recent_members: recentMembers,
      recent_requests: recentRequests,
      recent_issues: recentIssues
    });
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    res.status(500).json({ message: 'Error fetching recent activity', error: error.message });
  }
});

export default router;
