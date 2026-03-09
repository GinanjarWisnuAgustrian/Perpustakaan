// Book Management Types for Library System

export type BookStatus = 'available' | 'borrowed' | 'reserved';
export type BookFormat = 'physical' | 'digital';

export interface Section {
  id: string;
  name: string;
  icon: string;
  description?: string;
  totalBooks: number;
  categories: Category[];
}

export interface Category {
  id: string;
  sectionId: string;
  name: string;
  description?: string;
  totalBooks: number;
}

export interface Book {
  id: string;
  // Basic Information
  coverImage?: string;
  title: string;
  author: string;
  isbn: string;
  language: string;
  publicationYear: number;
  
  // Classification
  sectionId: string;
  categoryId: string;
  
  // Library Information
  libraryBranch: string;
  shelfNumber: string;
  copyId: string;
  
  // Book Status
  status: BookStatus;
  format: BookFormat;
  totalCopies: number;
  availableCopies: number;
  
  // Additional Information
  description?: string;
  keywords: string[];
  
  // New Fields
  pdfFilePath?: string;
  price?: number;
  currency?: string;
  
  // Activity Log
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  borrowingHistory?: BorrowingRecord[];
  
  // QR Code
  qrCode?: string;
}

export interface BorrowingRecord {
  id: string;
  bookId: string;
  userId: string;
  userName: string;
  borrowedAt: Date;
  returnedAt?: Date;
  dueDate: Date;
}

export interface BookFormData {
  coverImage?: string;
  title: string;
  author: string;
  isbn: string;
  language: string;
  publicationYear: number;
  sectionId: string;
  categoryId: string;
  libraryBranch: string;
  shelfNumber: string;
  copyId: string;
  status: BookStatus;
  format: BookFormat;
  totalCopies: number;
  availableCopies: number;
  description?: string;
  keywords: string[];
  pdfFilePath?: string;
  price?: number;
  currency?: string;
}

// Filter types
export interface BookFilters {
  search: string;
  sectionId: string;
  categoryId: string;
  author: string;
  status: BookStatus | '';
  format: BookFormat | '';
}
