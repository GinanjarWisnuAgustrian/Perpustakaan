import fetch from 'node-fetch';

const API_URL = 'http://localhost:3000/api/admin/books';

const bookData = {
    title: "Test Book Repro " + Date.now(),
    author: "Repro Author",
    isbn: "978-013" + Math.floor(Math.random() * 1000000000),
    section: "technology",
    category: "programming",
    description: "A test book to reproduce the error",
    language: "English",
    publication_year: 2024,
    total_copies: 5,
    available_copies: 5,
    status: "available",
    format: "physical",
    shelf_location: "A-99",
    price: 29.99,
    currency: "USD",
    cover_image: ""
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
    try {
        const json = JSON.parse(text);
        console.log("Parsed JSON:", json);
    } catch (e) {
        console.log("Could not parse JSON");
    }
})
.catch(err => console.error("Fetch error:", err));
