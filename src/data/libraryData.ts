import { Section, Category, Book } from '@/types/bookManagement';

// Mock Sections Data
export const sectionsData: Section[] = [
  {
    id: 'academic',
    name: 'Academic Books',
    icon: 'GraduationCap',
    description: 'Educational and scholarly materials',
    totalBooks: 245,
    categories: []
  },
  {
    id: 'novels',
    name: 'Novels & Stories',
    icon: 'BookOpen',
    description: 'Fiction and literature',
    totalBooks: 189,
    categories: []
  },
  {
    id: 'religious',
    name: 'Religious Books',
    icon: 'BookBookmark',
    description: 'Spiritual and religious texts',
    totalBooks: 78,
    categories: []
  },
  {
    id: 'technology',
    name: 'Technology Books',
    icon: 'Desktop',
    description: 'Computing and tech resources',
    totalBooks: 156,
    categories: []
  },
  {
    id: 'magazines',
    name: 'Magazines & Journals',
    icon: 'Newspaper',
    description: 'Periodicals and publications',
    totalBooks: 92,
    categories: []
  },
  {
    id: 'children',
    name: 'Children Books',
    icon: 'Baby',
    description: 'Books for young readers',
    totalBooks: 134,
    categories: []
  },
  {
    id: 'references',
    name: 'References & Atlases',
    icon: 'Globe',
    description: 'Reference materials and maps',
    totalBooks: 45,
    categories: []
  }
];

// Mock Categories Data
export const categoriesData: Category[] = [
  // Technology Books Categories
  { id: 'programming', sectionId: 'technology', name: 'Programming', totalBooks: 42, description: 'Software development and coding' },
  { id: 'cybersecurity', sectionId: 'technology', name: 'Cybersecurity', totalBooks: 28, description: 'Network and information security' },
  { id: 'ai', sectionId: 'technology', name: 'Artificial Intelligence', totalBooks: 35, description: 'Machine learning and AI' },
  { id: 'databases', sectionId: 'technology', name: 'Databases', totalBooks: 24, description: 'Database design and management' },
  { id: 'networking', sectionId: 'technology', name: 'Networking', totalBooks: 27, description: 'Computer networks and protocols' },
  
  // Academic Books Categories
  { id: 'medicine', sectionId: 'academic', name: 'Medicine', totalBooks: 68, description: 'Medical sciences and healthcare' },
  { id: 'engineering', sectionId: 'academic', name: 'Engineering', totalBooks: 54, description: 'Engineering disciplines' },
  { id: 'business', sectionId: 'academic', name: 'Business', totalBooks: 45, description: 'Business and management' },
  { id: 'science', sectionId: 'academic', name: 'Science', totalBooks: 78, description: 'Natural and physical sciences' },
  
  // Novels Categories
  { id: 'fiction', sectionId: 'novels', name: 'Fiction', totalBooks: 89, description: 'General fiction' },
  { id: 'mystery', sectionId: 'novels', name: 'Mystery & Thriller', totalBooks: 45, description: 'Mystery and suspense' },
  { id: 'romance', sectionId: 'novels', name: 'Romance', totalBooks: 32, description: 'Romantic literature' },
  { id: 'scifi', sectionId: 'novels', name: 'Science Fiction', totalBooks: 23, description: 'Sci-fi and fantasy' },
  
  // Children Books Categories
  { id: 'picture', sectionId: 'children', name: 'Picture Books', totalBooks: 56, description: 'Illustrated stories' },
  { id: 'earlyreaders', sectionId: 'children', name: 'Early Readers', totalBooks: 38, description: 'Beginning reader books' },
  { id: 'youngadult', sectionId: 'children', name: 'Young Adult', totalBooks: 40, description: 'Teen literature' },
  
  // Religious Books Categories
  { id: 'islamic', sectionId: 'religious', name: 'Islamic Studies', totalBooks: 45, description: 'Islamic literature' },
  { id: 'christianity', sectionId: 'religious', name: 'Christianity', totalBooks: 33, description: 'Christian texts' },
  
  // Magazines Categories
  { id: 'scientific', sectionId: 'magazines', name: 'Scientific Journals', totalBooks: 48, description: 'Academic publications' },
  { id: 'lifestyle', sectionId: 'magazines', name: 'Lifestyle Magazines', totalBooks: 44, description: 'General interest magazines' },
  
  // References Categories
  { id: 'encyclopedias', sectionId: 'references', name: 'Encyclopedias', totalBooks: 15, description: 'Reference encyclopedias' },
  { id: 'atlases', sectionId: 'references', name: 'Atlases & Maps', totalBooks: 20, description: 'Geographic references' },
  { id: 'dictionaries', sectionId: 'references', name: 'Dictionaries', totalBooks: 10, description: 'Language dictionaries' }
];

// Mock Books Data
export const booksData: Book[] = [
  // Programming Books
  {
    id: 'book-001',
    coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=300',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '978-0132350884',
    language: 'English',
    publicationYear: 2008,
    sectionId: 'technology',
    categoryId: 'programming',
    libraryBranch: 'Main Library',
    shelfNumber: 'A-12',
    copyId: 'CC-001',
    status: 'available',
    format: 'physical',
    totalCopies: 5,
    availableCopies: 3,
    description: 'A Handbook of Agile Software Craftsmanship',
    keywords: ['programming', 'software', 'clean code', 'agile'],
    createdAt: new Date('2023-01-15'),
    updatedAt: new Date('2024-01-10'),
    createdBy: 'Admin'
  },
  {
    id: 'book-002',
    coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300',
    title: 'The Pragmatic Programmer',
    author: 'David Thomas',
    isbn: '978-0135957059',
    language: 'English',
    publicationYear: 2019,
    sectionId: 'technology',
    categoryId: 'programming',
    libraryBranch: 'Main Library',
    shelfNumber: 'A-14',
    copyId: 'PP-001',
    status: 'borrowed',
    format: 'physical',
    totalCopies: 3,
    availableCopies: 0,
    description: 'Your Journey To Mastery, 20th Anniversary Edition',
    keywords: ['programming', 'software', 'best practices'],
    createdAt: new Date('2023-02-20'),
    updatedAt: new Date('2024-02-15'),
    createdBy: 'Admin'
  },
  {
    id: 'book-003',
    coverImage: 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=300',
    title: 'JavaScript: The Good Parts',
    author: 'Douglas Crockford',
    isbn: '978-0596517748',
    language: 'English',
    publicationYear: 2008,
    sectionId: 'technology',
    categoryId: 'programming',
    libraryBranch: 'Tech Branch',
    shelfNumber: 'B-03',
    copyId: 'JS-001',
    status: 'reserved',
    format: 'digital',
    totalCopies: 10,
    availableCopies: 8,
    description: 'The good parts of JavaScript',
    keywords: ['javascript', 'web', 'programming'],
    createdAt: new Date('2023-03-10'),
    updatedAt: new Date('2024-03-01'),
    createdBy: 'Admin'
  },
  {
    id: 'book-004',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300',
    title: 'Introduction to Machine Learning',
    author: 'Ethem Alpaydin',
    isbn: '978-0262043793',
    language: 'English',
    publicationYear: 2020,
    sectionId: 'technology',
    categoryId: 'ai',
    libraryBranch: 'Main Library',
    shelfNumber: 'C-05',
    copyId: 'ML-001',
    status: 'available',
    format: 'physical',
    totalCopies: 4,
    availableCopies: 4,
    description: 'Comprehensive introduction to machine learning',
    keywords: ['machine learning', 'ai', 'data science'],
    createdAt: new Date('2023-04-05'),
    updatedAt: new Date('2024-04-01'),
    createdBy: 'Admin'
  },
  {
    id: 'book-005',
    coverImage: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300',
    title: 'Network Security Essentials',
    author: 'William Stallings',
    isbn: '978-0134527338',
    language: 'English',
    publicationYear: 2017,
    sectionId: 'technology',
    categoryId: 'cybersecurity',
    libraryBranch: 'Tech Branch',
    shelfNumber: 'D-08',
    copyId: 'NS-001',
    status: 'available',
    format: 'physical',
    totalCopies: 2,
    availableCopies: 1,
    description: 'Applications and Standards',
    keywords: ['security', 'networking', 'cybersecurity'],
    createdAt: new Date('2023-05-12'),
    updatedAt: new Date('2024-05-10'),
    createdBy: 'Admin'
  },
  // Fiction Books
  {
    id: 'book-006',
    coverImage: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?w=300',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    isbn: '978-0743273565',
    language: 'English',
    publicationYear: 1925,
    sectionId: 'novels',
    categoryId: 'fiction',
    libraryBranch: 'Main Library',
    shelfNumber: 'F-01',
    copyId: 'GG-001',
    status: 'available',
    format: 'physical',
    totalCopies: 6,
    availableCopies: 4,
    description: 'A classic American novel',
    keywords: ['fiction', 'classic', 'american literature'],
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2024-01-01'),
    createdBy: 'Admin'
  }
];

// Helper functions
export const getSectionById = (id: string): Section | undefined => {
  return sectionsData.find(section => section.id === id);
};

export const getCategoriesBySection = (sectionId: string): Category[] => {
  return categoriesData.filter(category => category.sectionId === sectionId);
};

export const getCategoryById = (id: string): Category | undefined => {
  return categoriesData.find(category => category.id === id);
};

export const getBooksByCategory = (categoryId: string): Book[] => {
  return booksData.filter(book => book.categoryId === categoryId);
};

export const getBookById = (id: string): Book | undefined => {
  return booksData.find(book => book.id === id);
};

export const filterBooks = (books: Book[], filters: Partial<{
  search: string;
  sectionId: string;
  categoryId: string;
  author: string;
  status: string;
  format: string;
}>): Book[] => {
  return books.filter(book => {
    if (filters.search && !book.title.toLowerCase().includes(filters.search.toLowerCase()) &&
        !book.author.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    if (filters.sectionId && book.sectionId !== filters.sectionId) return false;
    if (filters.categoryId && book.categoryId !== filters.categoryId) return false;
    if (filters.author && !book.author.toLowerCase().includes(filters.author.toLowerCase())) return false;
    if (filters.status && book.status !== filters.status) return false;
    if (filters.format && book.format !== filters.format) return false;
    return true;
  });
};
