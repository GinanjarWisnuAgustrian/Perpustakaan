// server/test-history-api.js
async function testHistoryAPI() {
  const userId = 1; // Assuming user ID 1 exists
  
  console.log('Testing Active Loans API...');
  try {
    const res1 = await fetch(`http://localhost:3000/api/user/loans?userId=${userId}`);
    const data1 = await res1.json();
    console.log('Active Loans:', JSON.stringify(data1, null, 2));
  } catch (e) { console.error('Active Loans Failed:', e.message); }

  console.log('\nTesting Loan History API...');
  try {
    const res2 = await fetch(`http://localhost:3000/api/user/loans/history?userId=${userId}`);
    const data2 = await res2.json();
    console.log('Loan History:', JSON.stringify(data2, null, 2));
  } catch (e) { console.error('History API Failed:', e.message); }
}

testHistoryAPI();
