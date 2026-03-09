import pool from './db.js';
import createPaymentsTable from './migrations/006_create_payments_table.js';
import createPaymentAuditLogTable from './migrations/007_create_payment_audit_log.js';

async function resetPaymentsDB() {
  console.log('Resetting Payments Database...');
  const connection = await pool.getConnection();
  try {
    // Drop in reverse order of dependencies
    console.log('Dropping payment_audit_log...');
    await connection.query('DROP TABLE IF EXISTS payment_audit_log');
    
    console.log('Dropping payments...');
    await connection.query('DROP TABLE IF EXISTS payments');
    
    console.log('Tables dropped. Re-running migrations...');
    
    await createPaymentsTable();
    await createPaymentAuditLogTable();
    
    console.log('✅ Database reset successfully.');
    
  } catch (error) {
    console.error('❌ Reset failed:', error);
  } finally {
    connection.release();
    process.exit(0);
  }
}

resetPaymentsDB();
