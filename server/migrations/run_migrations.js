import updateUsersTable from './001_update_users_table.js';
import createBooksTable from './002_create_books_table.js';
import createBorrowRequestsTable from './003_create_borrow_requests_table.js';
import createIssuesTable from './004_create_issues_table.js';

const runAllMigrations = async () => {
  console.log('================================');
  console.log('Starting Database Migrations');
  console.log('================================\n');

  try {
    await updateUsersTable();
    await createBooksTable();
    await createBorrowRequestsTable();
    await createIssuesTable();

    console.log('\n================================');
    console.log('✓ All migrations completed successfully!');
    console.log('================================');
    process.exit(0);
  } catch (error) {
    console.error('\n================================');
    console.error('✗ Migration failed:', error.message);
    console.error('================================');
    process.exit(1);
  }
};

runAllMigrations();
