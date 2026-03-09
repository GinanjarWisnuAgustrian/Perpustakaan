import pool from './server/db.js';
import fs from 'fs';

async function inspect() {
    try {
        console.log("Querying database...");
        const [rows] = await pool.query('DESCRIBE books');
        console.log("Got rows:", rows.length);
        const output = JSON.stringify(rows, null, 2);
        fs.writeFileSync('schema_output.txt', output);
        console.log("Wrote to schema_output.txt");
        process.exit(0);
    } catch (e) {
        console.error("Error:", e);
        process.exit(1);
    }
}

inspect();
