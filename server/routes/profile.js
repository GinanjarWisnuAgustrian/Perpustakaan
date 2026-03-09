import express from 'express';
import bcrypt from 'bcrypt';
import pool from '../db.js';
import { uploadProfileImage, deleteFile } from '../middleware/upload.js';
import path from 'path';

const router = express.Router();

// GET current user profile
router.get('/', async (req, res) => {
  try {
    // In a real app, you'd get userId from JWT/session
    // For now, using query param or header
    const userId = req.query.userId || req.headers['x-user-id'];
    
    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    const [users] = await pool.execute(
      'SELECT id, name, email, profile_image, role, created_at FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: users[0] });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
});

// PUT update user profile (name, email)
router.put('/', async (req, res) => {
  try {
    const userId = req.query.userId || req.headers['x-user-id'];
    const { name, email } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }

    // Check if email is already taken by another user
    const [existing] = await pool.execute(
      'SELECT id FROM users WHERE email = ? AND id != ?',
      [email, userId]
    );

    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    await pool.execute(
      'UPDATE users SET name = ?, email = ? WHERE id = ?',
      [name, email, userId]
    );

    const [updatedUser] = await pool.execute(
      'SELECT id, name, email, profile_image, role FROM users WHERE id = ?',
      [userId]
    );

    res.json({ 
      message: 'Profile updated successfully', 
      user: updatedUser[0]
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Error updating profile', error: error.message });
  }
});

// POST upload profile image
router.post('/image', (req, res) => {
  uploadProfileImage(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    try {
      const userId = req.query.userId || req.headers['x-user-id'];

      if (!userId) {
        // Clean up uploaded file if user ID is missing
        deleteFile(req.file.path);
        return res.status(400).json({ message: 'User ID required' });
      }

      // Get old profile image path to delete it
      const [users] = await pool.execute(
        'SELECT profile_image FROM users WHERE id = ?',
        [userId]
      );

      if (users.length > 0 && users[0].profile_image) {
        const oldImagePath = path.join(process.cwd(), 'server', 'uploads', 'profiles', path.basename(users[0].profile_image));
        deleteFile(oldImagePath);
      }

      // Store relative path in database
      const imagePath = `/uploads/profiles/${req.file.filename}`;

      await pool.execute(
        'UPDATE users SET profile_image = ? WHERE id = ?',
        [imagePath, userId]
      );

      res.json({ 
        message: 'Profile image uploaded successfully', 
        imagePath 
      });
    } catch (error) {
      // Clean up uploaded file on error
      if (req.file) {
        deleteFile(req.file.path);
      }
      console.error('Upload image error:', error);
      res.status(500).json({ message: 'Error uploading image', error: error.message });
    }
  });
});

// PUT update password
router.put('/password', async (req, res) => {
  try {
    const userId = req.query.userId || req.headers['x-user-id'];
    const { currentPassword, newPassword } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    // Verify current password
    const [users] = await pool.execute(
      'SELECT password FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const passwordMatch = await bcrypt.compare(currentPassword, users[0].password);

    if (!passwordMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.execute(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, userId]
    );

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Update password error:', error);
    res.status(500).json({ message: 'Error updating password', error: error.message });
  }
});

export default router;
