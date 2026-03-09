import express from 'express';
import pool from '../db.js';
import multer from 'multer';
import { uploadBookThumbnail, uploadBookPdf } from '../middleware/upload.js';
import { deleteFile } from '../middleware/upload.js';
import path from 'path';
import fs from 'fs';

const router = express.Router();

// GET all books (with pagination and filters)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';
    const section = req.query.section || '';
    const category = req.query.category || '';
    const status = req.query.status || '';
    const format = req.query.format || '';

    let query = 'SELECT * FROM books WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (title LIKE ? OR author LIKE ? OR isbn LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (section) {
      query += ' AND section = ?';
      params.push(section);
    }

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (format) {
      query += ' AND format = ?';
      params.push(format);
    }

    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
    const [countResult] = await pool.execute(countQuery, params);
    const total = countResult[0].total;

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [books] = await pool.execute(query, params);

    res.json({
      books,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({ message: 'Error fetching books', error: error.message });
  }
});

// GET single book by ID
router.get('/:id', async (req, res) => {
  try {
    const [books] = await pool.execute(
      'SELECT * FROM books WHERE id = ?',
      [req.params.id]
    );

    if (books.length === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json({ book: books[0] });
  } catch (error) {
    console.error('Get book error:', error);
    res.status(500).json({ message: 'Error fetching book', error: error.message });
  }
});

// POST create new book
router.post('/', async (req, res) => {
  try {
    // Debug log to file
    const logPath = path.join(process.cwd(), 'server', 'debug_books.log');
    const logData = `[${new Date().toISOString()}] POST /api/admin/books Body: ${JSON.stringify(req.body)}\n`;
    fs.appendFileSync(logPath, logData);

    const {
      title,
      author,
      isbn,
      section,
      category,
      description,
      language,
      publication_year,
      publisher,
      total_copies,
      available_copies,
      status,
      format,
      shelf_location,
      cover_image,
      price,
      currency
    } = req.body;

    if (!title || !author || !isbn) {
      return res.status(400).json({ message: 'Title, author, and ISBN are required' });
    }

    // Check if ISBN already exists
    const [existing] = await pool.execute(
      'SELECT id FROM books WHERE isbn = ?',
      [isbn]
    );

    if (existing.length > 0) {
      return res.status(409).json({ message: 'Book with this ISBN already exists' });
    }

    const [result] = await pool.execute(
      `INSERT INTO books (
        title, author, isbn, section, category, description,
        language, publication_year, publisher, total_copies, available_copies,
        status, format, shelf_location, library_branch, copy_id, 
        cover_image, price, currency, keywords
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        author,
        isbn,
        section || 'General',
        category || 'Uncategorized',
        description || '',
        language || 'English',
        publication_year || new Date().getFullYear(),
        publisher || 'Unknown',
        total_copies || 1,
        available_copies || total_copies || 1,
        status || 'available',
        format || 'physical',
        shelf_location || 'Pending',
        req.body.library_branch || 'Main Library',
        req.body.copy_id || '',
        cover_image || '',
        price || 0.00,
        currency || 'USD',
        JSON.stringify(req.body.keywords || [])
      ]
    );

    const [newBook] = await pool.execute(
      'SELECT * FROM books WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      message: 'Book created successfully',
      book: newBook[0]
    });
  } catch (error) {
    console.error('Create book error:', error);
    try {
        const logPath = path.join(process.cwd(), 'server', 'debug_books.log');
        fs.appendFileSync(logPath, `[ERROR] ${new Date().toISOString()}: ${error.message}\n${error.stack}\n`);
    } catch (e) { console.error("Logging failed", e); }
    
    res.status(500).json({ message: 'Error creating book: ' + error.message, error: error.message });
  }
});

// POST upload book thumbnail
router.post('/:id/thumbnail', (req, res) => {
  uploadBookThumbnail(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    try {
      const bookId = req.params.id;

      // Get old cover image to delete it
      const [books] = await pool.execute(
        'SELECT cover_image FROM books WHERE id = ?',
        [bookId]
      );

      if (books.length === 0) {
        deleteFile(req.file.path);
        return res.status(404).json({ message: 'Book not found' });
      }

      if (books[0].cover_image) {
        const oldImagePath = path.join(process.cwd(), 'server', 'uploads', 'books', path.basename(books[0].cover_image));
        deleteFile(oldImagePath);
      }

      // Store relative path
      const imagePath = `/uploads/books/${req.file.filename}`;

      await pool.execute(
        'UPDATE books SET cover_image = ? WHERE id = ?',
        [imagePath, bookId]
      );

      res.json({
        message: 'Book thumbnail uploaded successfully',
        imagePath
      });
    } catch (error) {
      if (req.file) {
        deleteFile(req.file.path);
      }
      console.error('Upload thumbnail error:', error);
      res.status(500).json({ message: 'Error uploading thumbnail', error: error.message });
    }
  });
});

// POST upload book PDF
router.post('/:id/pdf', (req, res) => {
  uploadBookPdf(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    try {
      const bookId = req.params.id;

      // Get old pdf to delete it
      const [books] = await pool.execute(
        'SELECT pdf_file_path FROM books WHERE id = ?',
        [bookId]
      );

      if (books.length === 0) {
        deleteFile(req.file.path);
        return res.status(404).json({ message: 'Book not found' });
      }

      if (books[0].pdf_file_path) {
        const oldPdfPath = path.join(process.cwd(), 'server', 'uploads', 'books', path.basename(books[0].pdf_file_path));
        deleteFile(oldPdfPath);
      }

      // Store relative path
      const pdfPath = `/uploads/books/${req.file.filename}`;

      await pool.execute(
        'UPDATE books SET pdf_file_path = ? WHERE id = ?',
        [pdfPath, bookId]
      );

      res.json({
        message: 'Book PDF uploaded successfully',
        pdfPath
      });
    } catch (error) {
      if (req.file) {
        deleteFile(req.file.path);
      }
      console.error('Upload PDF error:', error);
      res.status(500).json({ message: 'Error uploading PDF', error: error.message });
    }
  });
});

// PUT update book
router.put('/:id', async (req, res) => {
  try {
    const bookId = req.params.id;
    const {
      title,
      author,
      isbn,
      section,
      category,
      description,
      language,
      publication_year,
      publisher,
      total_copies,
      available_copies,
      status,
      format,
      shelf_location,
      price,
      currency
    } = req.body;

    // Check if book exists
    const [books] = await pool.execute(
      'SELECT id FROM books WHERE id = ?',
      [bookId]
    );

    if (books.length === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }

    await pool.execute(
      `UPDATE books SET
        title = COALESCE(?, title),
        author = COALESCE(?, author),
        isbn = COALESCE(?, isbn),
        section = COALESCE(?, section),
        category = COALESCE(?, category),
        description = COALESCE(?, description),
        language = COALESCE(?, language),
        publication_year = COALESCE(?, publication_year),
        publisher = COALESCE(?, publisher),
        total_copies = COALESCE(?, total_copies),
        available_copies = COALESCE(?, available_copies),
        status = COALESCE(?, status),
        format = COALESCE(?, format),
        shelf_location = COALESCE(?, shelf_location),
        updated_at = CURRENT_TIMESTAMP,
        price = COALESCE(?, price),
        currency = COALESCE(?, currency),
        library_branch = COALESCE(?, library_branch),
        copy_id = COALESCE(?, copy_id),
        keywords = COALESCE(?, keywords)
      WHERE id = ?`,
      [
        title, author, isbn, section, category, description,
        language, publication_year, publisher, total_copies, available_copies,
        status, format, shelf_location, price, currency, 
        req.body.library_branch, req.body.copy_id, 
        req.body.keywords ? JSON.stringify(req.body.keywords) : null,
        bookId
      ]
    );

    const [updatedBook] = await pool.execute(
      'SELECT * FROM books WHERE id = ?',
      [bookId]
    );

    res.json({
      message: 'Book updated successfully',
      book: updatedBook[0]
    });
  } catch (error) {
    console.error('Update book error:', error);
    res.status(500).json({ message: 'Error updating book', error: error.message });
  }
});

// DELETE book
router.delete('/:id', async (req, res) => {
  try {
    const bookId = req.params.id;

    // Get book to delete cover image
    const [books] = await pool.execute(
      'SELECT cover_image, pdf_file_path FROM books WHERE id = ?',
      [bookId]
    );

    if (books.length === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Delete cover image if exists
    if (books[0].cover_image) {
      const imagePath = path.join(process.cwd(), 'server', 'uploads', 'books', path.basename(books[0].cover_image));
      deleteFile(imagePath);
    }

    // Delete PDF if exists
    if (books[0].pdf_file_path) {
      const pdfPath = path.join(process.cwd(), 'server', 'uploads', 'books', path.basename(books[0].pdf_file_path));
      deleteFile(pdfPath);
    }

    await pool.execute('DELETE FROM books WHERE id = ?', [bookId]);

    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({ message: 'Error deleting book', error: error.message });
  }
});

export default router;
