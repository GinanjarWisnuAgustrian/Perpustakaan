import migration005 from './005_add_image_columns.js';

// Run migration
migration005()
  .then(() => {
    console.log('✓ All migrations completed successfully');
    process.exit(0);
  })
  .catch(error => {
    console.error('✗ Migration failed:', error);
    process.exit(1);
  });
