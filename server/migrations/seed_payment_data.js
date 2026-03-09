import pool from '../db.js';

const seedPaymentData = async () => {
  try {
    const connection = await pool.getConnection();
    
    console.log('Seeding sample payment data...');

    // Get some users and books for reference
    const [users] = await connection.execute('SELECT id FROM users LIMIT 5');
    const [books] = await connection.execute('SELECT id FROM books LIMIT 5');

    if (users.length === 0) {
      console.log('No users found. Please create users first.');
      connection.release();
      return;
    }

    const paymentTypes = ['book_purchase', 'borrowing_fee', 'late_fee', 'membership_fee', 'reservation_fee'];
    const paymentMethods = ['cash', 'credit_card', 'paypal', 'bank_transfer'];
    const paymentStatuses = ['paid', 'pending', 'failed', 'refunded'];

    const payments = [];

    // Generate 50 sample payments
    for (let i = 0; i < 50; i++) {
      const user = users[Math.floor(Math.random() * users.length)];
      const book = books.length > 0 ? books[Math.floor(Math.random() * books.length)] : null;
      const paymentType = paymentTypes[Math.floor(Math.random() * paymentTypes.length)];
      const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
      const paymentStatus = paymentStatuses[Math.floor(Math.random() * paymentStatuses.length)];
      
      // Generate random amount between 5 and 100
      const amount = (Math.random() * 95 + 5).toFixed(2);
      
      // Generate payment ID
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 90)); // Random date within last 90 days
      const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
      const random = Math.random().toString(36).substring(2, 8).toUpperCase();
      const paymentId = `PAY-${dateStr}-${random}`;

      // Transaction reference for credit card and paypal
      const transactionRef = ['credit_card', 'paypal'].includes(paymentMethod) 
        ? `TXN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`
        : null;

      payments.push([
        paymentId,
        user.id,
        book?.id || null,
        paymentType,
        amount,
        'USD',
        paymentMethod,
        paymentStatus,
        transactionRef,
        null, // card_last_four
        null, // billing_address
        `Sample payment for ${paymentType.replace(/_/g, ' ')}`,
        null, // admin_notes
        false, // is_offline
        'synced',
        null, // synced_at
        null, // created_by
        date.toISOString().slice(0, 19).replace('T', ' '), // created_at
        date.toISOString().slice(0, 19).replace('T', ' ')  // updated_at
      ]);
    }

    // Insert payments
    for (const payment of payments) {
      await connection.execute(
        `INSERT INTO payments (
          payment_id, user_id, book_id, payment_type, amount, currency,
          payment_method, payment_status, transaction_reference, card_last_four,
          billing_address, payment_description, admin_notes, is_offline,
          sync_status, synced_at, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        payment
      );
    }

    console.log(`Successfully seeded ${payments.length} sample payments!`);
    connection.release();
  } catch (error) {
    console.error('Error seeding payment data:', error);
    throw error;
  }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedPaymentData()
    .then(() => {
      console.log('Seeding completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}

export default seedPaymentData;
