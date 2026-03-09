// using native fetch
async function verifyAllPayments() {
  const baseUrl = 'http://localhost:3000/api/admin/payments';
  console.log('Verifying Payment Endpoints...');

  const endpoints = [
    '/',
    '/summary',
    '/analytics/revenue',
    '/analytics/distribution',
    '/analytics/top-books'
  ];

  for (const endpoint of endpoints) {
    const url = baseUrl + endpoint;
    console.log(`Testing ${url}...`);
    try {
      const response = await fetch(url);
      console.log(`Status: ${response.status}`);
      if (response.ok) {
        console.log('✅ Success');
      } else {
        const text = await response.text();
        console.log(`❌ Failed: ${text}`);
      }
    } catch (err) {
      console.error(`❌ Request Failed: ${err.message}`);
    }
    console.log('---');
  }
}

verifyAllPayments();
