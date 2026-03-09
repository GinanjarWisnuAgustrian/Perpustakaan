import pool from './db.js';
// Migration script run via child_process if needed
// Actually, run_payment_migrations.js has runPaymentMigrations() call at the end, so importing it will run it.
// But we want to check first.

// Let's just reimplement the check here to be safe and avoid side effects if we change the migration file later.

async function checkSchema() {
  console.log('Checking database schema...');
  try {
    const connection = await pool.getConnection();
    
    // Check payments table
    const [paymentsTable] = await connection.query("SHOW TABLES LIKE 'payments'");
    if (paymentsTable.length === 0) {
      console.log('❌ Table "payments" DOES NOT exist.');
      console.log('Running migrations...');
      // We can running the migration script via child_process to ensure clean environment
      const { execSync } = await import('child_process');
      try {
        execSync('node server/migrations/run_payment_migrations.js', { stdio: 'inherit' });
        console.log('✅ Migrations run successfully.');
      } catch (e) {
        console.error('❌ Failed to run migrations:', e.message);
      }
    } else {
      console.log('✅ Table "payments" exists.');
      const [columns] = await connection.query("SHOW COLUMNS FROM payments");
      console.log('Payments columns:', columns.map(c => c.Field).join(', '));
    }

    // Check payment_audit_log table
    const [auditTable] = await connection.query("SHOW TABLES LIKE 'payment_audit_log'");
    if (auditTable.length === 0) {
      console.log('❌ Table "payment_audit_log" DOES NOT exist.');
      // If payments existed but this didn't, we might need to run migration too.
      // The migration script runs both.
    } else {
      console.log('✅ Table "payment_audit_log" exists.');
    }

    connection.release();
    process.exit(0);
  } catch (error) {
    console.error('Schema check failed:', error);
    process.exit(1);
  }
}

checkSchema();
