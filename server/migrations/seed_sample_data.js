import pool from '../db.js';

const insertSampleData = async () => {
  try {
    const connection = await pool.getConnection();
    
    console.log('Inserting sample books...');

    // Sample books
    const books = [
      { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780062316097', category: 'History', section: 'Non-Fiction' },
      { title: 'The Lean Startup', author: 'Eric Ries', isbn: '9780307887894', category: 'Business', section: 'Business', total_copies: 3, available_copies: 2 },
      { title: 'Deep Work', author: 'Cal Newport', isbn: '9781455586691', category: 'Productivity', section: 'Self-Help' },
      { title: '1984', author: 'George Orwell', isbn: '9780451524935', category: 'Fiction', section: 'Classic Literature', total_copies: 5, available_copies: 3 },
      { title: 'Atomic Habits', author: 'James Clear', isbn: '9780735211292', category: 'Self-Help', section: 'Self-Help', total_copies: 4, available_copies: 4 },
    ];

    for (const book of books) {
      await connection.query(
        `INSERT INTO books (title, author, isbn, category, section, total_copies, available_copies) 
         VALUES (?, ?, ?, ?, ?, ?, ?) 
         ON DUPLICATE KEY UPDATE title=title`,
        [book.title, book.author, book.isbn, book.category, book.section, book.total_copies || 1, book.available_copies || 1]
      );
    }

    console.log('Sample books inserted!');

    // Create some sample borrow requests
    console.log('Inserting sample borrow requests...');
    
    const [users] = await connection.query('SELECT id FROM users LIMIT 3');
    const [booksData] = await connection.query('SELECT id FROM books LIMIT 3');

    if (users.length > 0 && booksData.length > 0) {
      const requests = [
        { 
          request_id: `REQ${Date.now()}1`, 
          user_id: users[0].id, 
          book_id: booksData[0].id, 
          request_type: 'borrow',
          status: 'pending',
          due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        },
        { 
          request_id: `REQ${Date.now()}2`, 
          user_id: users[0].id, 
          book_id: booksData[1].id, 
          request_type: 'borrow',
          status: 'approved',
          due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        }
      ];

      for (const req of requests) {
        await connection.query(
          `INSERT INTO borrow_requests (request_id, user_id, book_id, request_type, status, due_date) 
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE request_id=request_id`,
          [req.request_id, req.user_id, req.book_id, req.request_type, req.status, req.due_date]
        );
      }
      console.log('Sample requests inserted!');
    }

    // Create sample issues
    console.log('Inserting sample issues...');
    const issues = [
      { issue_type: 'overdue', description: 'Book overdue by 5 days', severity: 'medium', user_id: users[0]?.id, book_id: booksData[0]?.id },
      { issue_type: 'suspended_member', description: 'Member account suspended due to policy violation', severity: 'high', user_id: users[0]?.id }
    ];

    for (const issue of issues) {
      await connection.query(
        `INSERT INTO issues (issue_type, description, severity, user_id, book_id) 
         VALUES (?, ?, ?, ?, ?)`,
        [issue.issue_type, issue.description, issue.severity, issue.user_id || null, issue.book_id || null]
      );
    }

    console.log('Sample issues inserted!');
    console.log('✓ All sample data inserted successfully!');
    
    connection.release();
    process.exit(0);
  } catch (error) {
    console.error('Sample data insertion failed:', error);
    process.exit(1);
  }
};

insertSampleData();
