import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';

// Ensure upload directories exist
const uploadDirs = {
  profiles: path.join(process.cwd(), 'server', 'uploads', 'profiles'),
  books: path.join(process.cwd(), 'server', 'uploads', 'books')
};

Object.values(uploadDirs).forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Storage configuration for profile images
const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirs.profiles);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// Storage configuration for book thumbnails
const bookStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirs.books);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// File filter for images only
const imageFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png, webp, gif)'));
  }
};

// Storage configuration for book PDFs
const pdfStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Only allow PDFs in the books directory (or a specific pdfs subdirectory if preferred)
    // Here we'll put them in uploads/books directly as requested or can separate.
    // The plan said uploads/books, let's keep it simple or make a pdfs folder?
    // The uploadDirs.books is server/uploads/books.
    // Let's stick to that for now to avoid complexity, or create a new one.
    cb(null, uploadDirs.books);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// File filter for PDFs
const pdfFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'));
  }
};

// Configure upload instances
export const uploadProfileImage = multer({
  storage: profileStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: imageFilter
}).single('profileImage');

export const uploadBookThumbnail = multer({
  storage: bookStorage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: imageFilter
}).single('thumbnail');

export const uploadBookPdf = multer({
  storage: pdfStorage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit for PDFs
  },
  fileFilter: pdfFilter
}).single('pdf');

// Helper function to delete old file
export const deleteFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
      console.log('Deleted old file:', filePath);
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  }
};

export default { uploadProfileImage, uploadBookThumbnail, uploadBookPdf, deleteFile };
