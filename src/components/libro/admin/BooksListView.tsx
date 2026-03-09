import { useState, useEffect } from "react";
import { 
  ArrowLeft, 
  Plus, 
  MagnifyingGlass, 
  Funnel, 
  Eye, 
  PencilSimple, 
  Trash,
  Book,
  QrCode,
  WifiHigh,
  WifiSlash
} from "@phosphor-icons/react";
import GlassPanel from "@/components/libro/GlassPanel";
import { Category, Book as BookType, BookStatus, BookFormat } from "@/types/bookManagement";
import { getSectionById } from "@/data/libraryData";

interface BooksListViewProps {
  category: Category;
  onBack: () => void;
  onAddBook: () => void;
  onViewBook: (book: BookType) => void;
  onEditBook: (book: BookType) => void;
  onDeleteBook: (book: BookType) => void;
  refreshTrigger?: number;
}

const statusStyles: Record<BookStatus, string> = {
  available: "bg-success text-success-foreground",
  borrowed: "bg-failed text-failed-foreground",
  reserved: "bg-pending text-pending-foreground",
};

const statusLabels: Record<BookStatus, string> = {
  available: "Available",
  borrowed: "Borrowed",
  reserved: "Reserved",
};

const BooksListView = ({ 
  category, 
  onBack, 
  onAddBook, 
  onViewBook, 
  onEditBook, 
  onDeleteBook,
  refreshTrigger = 0
}: BooksListViewProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookStatus | "">("");
  const [formatFilter, setFormatFilter] = useState<BookFormat | "">("");
  const [isOnline] = useState(true);
  const [books, setBooks] = useState<BookType[]>([]);
  const [loading, setLoading] = useState(true);

  const section = getSectionById(category.sectionId);
  
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        // Fetch books for this category
        // Assuming we added category filter to backend.
        // We can also just fetch all and filter in frontend if backend filter is missing, 
        // but robust solution is backend filter.
        const response = await fetch(`/api/admin/books?category=${category.id}&limit=100`);
        if (!response.ok) throw new Error('Failed to fetch books');
        
        const data = await response.json();
        
        // Map backend data to frontend model if necessary
        // The backend returns snake_case, frontend uses camelCase ?
        // Let's check keys. In Catalog.tsx we mapped. 
        // We should likely map here too.
        
        const mappedBooks: BookType[] = data.books.map((b: any) => ({
          id: b.id.toString(),
          coverImage: b.cover_image 
             ? (b.cover_image.startsWith('http') ? b.cover_image : `http://localhost:3000${b.cover_image}`) // Fixed URL for now, strictly should use relative or configured base
             : "", 
          title: b.title,
          author: b.author,
          isbn: b.isbn,
          language: b.language,
          publicationYear: b.publication_year,
          sectionId: b.section,
          categoryId: b.category,
          libraryBranch: b.shelf_location || "Main Library", // Mapping shelf_location to logical or keeping as is? 
          // Wait, 'libraryBranch' and 'shelfNumber' are separate in UI. 
          // DB has shelf_location.
          shelfNumber: b.shelf_location,
          copyId: b.id.toString(), // Simplify for now
          status: b.status,
          format: b.format,
          totalCopies: b.total_copies,
          availableCopies: b.available_copies,
          description: b.description,
          keywords: [], // Backend doesn't return keywords yet? Or separate table?
          createdAt: new Date(b.created_at),
          updatedAt: new Date(b.updated_at),
          createdBy: "Admin", // Placeholder
          price: b.price ? parseFloat(b.price) : 0,
          currency: b.currency,
          pdfFilePath: b.pdf_file_path
        }));

        setBooks(mappedBooks);
      } catch (error) {
        console.error("Error fetching books:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [category.id, refreshTrigger]);
  
  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         book.isbn.includes(searchQuery);
    const matchesStatus = !statusFilter || book.status === statusFilter;
    const matchesFormat = !formatFilter || book.format === formatFilter;
    return matchesSearch && matchesStatus && matchesFormat;
  });

  return (
    <section className="space-y-6 animate-fadeIn">
      {/* Header */}
      <GlassPanel className="p-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-foreground/5 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="p-3 bg-primary/10 rounded-xl">
              <Book className="w-8 h-8 text-primary" weight="duotone" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{section?.name}</span>
                <span>→</span>
                <span className="text-primary font-medium">{category.name}</span>
              </div>
              <h2 className="text-3xl font-bold">Books</h2>
              <p className="text-muted-foreground">{filteredBooks.length} books found</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Connection Status */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
              isOnline ? "bg-success/50 text-success-foreground" : "bg-failed/50 text-failed-foreground"
            }`}>
              {isOnline ? <WifiHigh weight="bold" /> : <WifiSlash weight="bold" />}
              {isOnline ? "Online" : "Offline"}
            </div>
            
            <button 
              onClick={onAddBook}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-xl shadow-lg font-bold hover:opacity-90 flex items-center gap-2 transition-all"
            >
              <Plus weight="bold" />
              Add Book
            </button>
          </div>
        </div>
      </GlassPanel>

      {/* Search & Filters */}
      <GlassPanel className="p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by title, author, or ISBN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {/* Filters */}
          <div className="flex gap-3">
            <div className="relative">
              <Funnel className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as BookStatus | "")}
                className="pl-9 pr-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none cursor-pointer min-w-[140px]"
              >
                <option value="">All Status</option>
                <option value="available">Available</option>
                <option value="borrowed">Borrowed</option>
                <option value="reserved">Reserved</option>
              </select>
            </div>

            <select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value as BookFormat | "")}
              className="px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none cursor-pointer min-w-[140px]"
            >
              <option value="">All Formats</option>
              <option value="physical">Physical</option>
              <option value="digital">Digital</option>
            </select>
          </div>
        </div>
      </GlassPanel>

      {/* Books Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredBooks.map((book) => (
          <GlassPanel 
            key={book.id} 
            className="overflow-hidden hover:scale-[1.02] transition-all duration-300 group"
          >
            {/* Book Cover */}
            <div className="relative h-48 bg-gradient-to-br from-primary/20 to-accent overflow-hidden">
              {book.coverImage ? (
                <img 
                  src={book.coverImage} 
                  alt={book.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Book className="w-16 h-16 text-primary/40" weight="duotone" />
                </div>
              )}
              
              {/* Format Badge */}
              <span className={`absolute top-3 left-3 text-xs font-bold px-2 py-1 rounded-full ${
                book.format === 'physical' 
                  ? 'bg-background/90 text-foreground' 
                  : 'bg-primary text-primary-foreground'
              }`}>
                {book.format === 'physical' ? '📚 Physical' : '💻 Digital'}
              </span>

              {/* QR Code Button */}
              <button className="absolute top-3 right-3 p-2 bg-background/90 rounded-lg hover:bg-background transition-colors">
                <QrCode className="w-5 h-5 text-foreground" weight="duotone" />
              </button>
            </div>

            {/* Book Info */}
            <div className="p-5">
              <h3 className="font-bold text-lg mb-1 line-clamp-1">{book.title}</h3>
              <p className="text-sm text-muted-foreground mb-3">{book.author}</p>

              {/* Status & Copies */}
              <div className="flex items-center justify-between mb-4">
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${statusStyles[book.status]}`}>
                  {statusLabels[book.status]}
                </span>
                <span className="text-xs text-muted-foreground">
                  {book.availableCopies}/{book.totalCopies} copies
                </span>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t border-border">
                <button 
                  onClick={() => onViewBook(book)}
                  className="flex-1 py-2 bg-primary/10 text-primary rounded-lg font-semibold hover:bg-primary/20 transition-colors flex items-center justify-center gap-1"
                >
                  <Eye weight="bold" size={16} />
                  View
                </button>
                <button 
                  onClick={() => onEditBook(book)}
                  className="p-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/80 transition-colors"
                >
                  <PencilSimple weight="bold" size={18} />
                </button>
                <button 
                  onClick={() => onDeleteBook(book)}
                  className="p-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-colors"
                >
                  <Trash weight="bold" size={18} />
                </button>
              </div>
            </div>
          </GlassPanel>
        ))}
      </div>

      {/* Empty State */}
      {filteredBooks.length === 0 && (
        <GlassPanel className="p-12 text-center">
          <Book className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
          <h3 className="text-xl font-bold mb-2">No Books Found</h3>
          <p className="text-muted-foreground mb-6">
            {searchQuery || statusFilter || formatFilter 
              ? "Try adjusting your search or filters"
              : "Start by adding books to this category"}
          </p>
          <button 
            onClick={onAddBook}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-all"
          >
            Add First Book
          </button>
        </GlassPanel>
      )}
    </section>
  );
};

export default BooksListView;
