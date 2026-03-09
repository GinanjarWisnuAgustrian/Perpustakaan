import createPaymentsTable from './006_create_payments_table.js';
import createPaymentAuditLogTable from './007_create_payment_audit_log.js';

const runPaymentMigrations = async () => {
  console.log('Running payment migrations...');
  
  try {
    await createPaymentsTable();
    await createPaymentAuditLogTable();
    console.log('All payment migrations completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

runPaymentMigrations();
