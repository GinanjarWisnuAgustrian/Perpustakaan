import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

import bcrypt from 'bcrypt';

async function testConnection() {
  console.log('Testing DB and Environment...');
  
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT
    });
    console.log('✅ Connected to database!');

    const [columns] = await connection.query('SHOW COLUMNS FROM users');
    console.log('Table columns detailed:', columns.map(c => `${c.Field} (Null:${c.Null}, Default:${c.Default})`).join('\n'));

    // Simulate Signup Insert
    console.log('Simulating signup...');
    const testEmail = `test_${Date.now()}@example.com`;
    try {
        const [result] = await connection.execute(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            ['Test User', testEmail, '$2b$10$YourHashHere', 'user']
        );
        console.log('✅ Signup simulation successful! Insert ID:', result.insertId);
        
        // Cleanup
        await connection.execute('DELETE FROM users WHERE id = ?', [result.insertId]);
    } catch (insertError) {
        console.error('❌ Signup simulation failed:', insertError.message);
    }
    
    await connection.end();

    console.log('Testing bcrypt...');
    const hash = await bcrypt.hash('test', 10);
    const match = await bcrypt.compare('test', hash);
    if (match) {
        console.log('✅ Bcrypt is working.');
    } else {
        console.error('❌ Bcrypt failed verification.');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testConnection();
