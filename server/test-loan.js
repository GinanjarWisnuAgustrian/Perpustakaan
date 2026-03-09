// server/test-loan.js
const testLoan = async () => {
    // Need a valid user ID and book ID
    const userId = 1; 
    const bookId = 2; // Assuming book 2 is a physical book
    
    console.log('Testing Loan Request...');
    
    try {
        const response = await fetch(`http://localhost:3000/api/user/loans/request?userId=${userId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                books: [{ bookId: bookId, duration: 14 }],
                pickupDate: new Date(Date.now() + 86400000).toISOString().split('T')[0] // tomorrow
            })
        });

        const status = response.status;
        const text = await response.text();
        
        console.log(`Status: ${status}`);
        console.log(`Response: ${text}`);

    } catch (error) {
        console.error('Fetch error:', error);
    }
};

testLoan();
