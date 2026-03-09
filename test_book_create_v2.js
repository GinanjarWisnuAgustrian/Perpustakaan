const API_URL = 'http://localhost:3000/api/admin/books';

const bookData = {
    title: "Debug Book " + Date.now(),
    author: "Debug Author",
    isbn: "978-DEBUG-" + Math.floor(Math.random() * 100000),
    section: "technology", 
    category: "programming",
    status: "available",
    format: "physical",
    price: 10.00,
    currency: "USD",
    // Missing: language, description, etc. (should default)
    // Missing: library_branch, copy_id
};

console.log("Sending data:", bookData);

fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bookData)
})
.then(async res => {
    console.log("Status:", res.status);
    const text = await res.text();
    console.log("Response body:", text);
})
.catch(err => console.error("Fetch error:", err));
