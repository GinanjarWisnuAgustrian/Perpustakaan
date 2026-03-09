// server/test-delete.js
async function testDelete() {
  const userId = 1;
  const baseUrl = 'http://localhost:3000/api/user/loans';

  console.log('1. Creating a test loan request...');
  // Create a loan first
  const createRes = await fetch(`${baseUrl}/request?userId=${userId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      books: [{ bookId: 1, duration: 7 }],
      pickupDate: new Date().toISOString().split('T')[0]
    })
  });
  
  if (!createRes.ok) {
    console.error('Failed to create loan:', await createRes.text());
    return;
  }
  
  const createData = await createRes.json();
  const loanId = createData.loanIds[0];
  console.log('Created Loan ID:', loanId);

  console.log('2. Attempting to delete the loan...');
  const deleteRes = await fetch(`${baseUrl}/${loanId}?userId=${userId}`, {
    method: 'DELETE'
  });

  if (deleteRes.ok) {
    console.log('Match Success: Loan deleted!');
  } else {
    console.error('Delete Failed:', await deleteRes.text());
  }
}

testDelete();
