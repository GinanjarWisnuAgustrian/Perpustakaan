// using native fetch
async function verifyPayments() {
  console.log('Verifying /api/admin/payments...');
  try {
    // We need to pass a user ID? The route checks headers or query.
    // router.get('/', ...) doesn't strictly require userId for GET, but let's see.
    // It does NOT require userId for GET /api/admin/payments.

    const response = await fetch('http://localhost:3000/api/admin/payments');
    console.log('Status:', response.status);
    
    if (response.ok) {
        const data = await response.json();
        console.log('Success! Data:', JSON.stringify(data, null, 2));
    } else {
        const text = await response.text();
        console.log('Error:', text);
    }

  } catch (err) {
    console.error('Request failed:', err);
  }
}

verifyPayments();
