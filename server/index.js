import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from './db.js';
import fs from 'fs';
import { format } from 'util';
import createUsersTable from './schema.js';
import membersRoutes from './routes/members.js';
import requestsRoutes from './routes/requests.js';
import dashboardRoutes from './routes/dashboard.js';
import issuesRoutes from './routes/issues.js';
import profileRoutes from './routes/profile.js';
import booksRoutes from './routes/books.js';
import loansRoutes from './routes/loans.js';
import paymentsRoutes from './routes/payments.js';
import adminPaymentsRoutes from './routes/admin/payments.js';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

// Debug Logging Setup
const LOG_FILE = path.join(__dirname, 'debug.log');
function logDebug(type, message, data = null) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] [${type}] ${message}${data ? '\n' + format(data) : ''}\n${'-'.repeat(50)}\n`;
  try {
    fs.appendFileSync(LOG_FILE, logEntry);
    console.log(`[DEBUG] ${message}`); // Also log to console
  } catch (err) {
    console.error('Failed to write log:', err);
  }
}

// Request Logger Middleware
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    logDebug('REQUEST', `${req.method} ${req.path}`, req.body);
  }
  next();
});

app.use(cors());
app.use(express.json());

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Initialize Schema
createUsersTable();

// Test Route
app.get('/api/test-db', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    res.json({ status: 'success', message: 'Connected to database "libro" successfully!' });
  } catch (error) {
    console.error('Database connection failed:', error);
    res.status(500).json({ status: 'error', message: 'Database connection failed', error: error.message });
  }
});

// Version Check Route
app.get('/api/version', (req, res) => {
    res.json({ version: '1.1.0', timestamp: Date.now() });
});

// Sign Up Route
app.post('/api/signup', async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide name, email, and password.' });
  }

  try {
    // Check if user already exists
    const [existingUsers] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return res.status(409).json({ message: 'User with this email already exists.' });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Insert user
    const userRole = role === 'admin' ? 'admin' : 'user';
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, userRole]
    );

    res.status(201).json({ 
      message: 'User registered successfully!', 
      user: { id: result.insertId, name, email, role: userRole } 
    });
  } catch (error) {
    logDebug('ERROR', 'Signup failed', error);
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Error registering user.', error: error.message });
  }
});

// Sign In Route
app.post('/api/signin', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password.' });
  }

  try {
    const [users] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = users[0];
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    res.json({
      message: 'Login successful!',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile_image: user.profile_image
      }
    });

  } catch (error) {
    logDebug('ERROR', 'Signin failed', error);
    console.error('Signin error:', error);
    res.status(500).json({ message: 'Error signing in.', error: error.message });
  }
});

// Admin Routes
app.use('/api/admin/members', membersRoutes);
app.use('/api/admin/requests', requestsRoutes);
app.use('/api/admin/dashboard', dashboardRoutes);
app.use('/api/admin/issues', issuesRoutes);
app.use('/api/admin/books', booksRoutes);
app.use('/api/admin/payments', adminPaymentsRoutes);

// User Routes
app.use('/api/user/profile', profileRoutes);
app.use('/api/user/loans', loansRoutes);
app.use('/api/user/payments', paymentsRoutes);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
  console.log(`Uploads directory: ${path.join(__dirname, 'uploads')}`);
});

