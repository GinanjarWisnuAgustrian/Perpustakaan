// server/test-purchase.js
async function testPurchase() {
  const userId = 1; // Assuming user ID 1 exists (from seed data)
  
  // We need to know a valid digital book ID. 
  // Let's try to find one first or just try ID 1.
  
  const payload = {
    bookId: 1,
    amount: 12.99,
    paymentMethod: 'credit_card',
    cardNumber: '1234567890123456',
    billingAddress: {
      street: '123 Main St',
      city: 'Test City',
      zip: '12345'
    }
  };

  console.log('Testing Purchase with payload:', payload);

  try {
    const response = await fetch(`http://localhost:3000/api/user/payments/process?userId=${userId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const status = response.status;
    const text = await response.text();
    
    console.log(`Status: ${status}`);
    console.log(`Response: ${text}`);

  } catch (error) {
    console.error('Fetch error:', error);
  }
}

testPurchase();
