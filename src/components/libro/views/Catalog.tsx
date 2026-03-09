import { useState, useCallback } from "react";
import { Heart, X } from "@phosphor-icons/react";
import PDFReader from "@/components/libro/PDFReader";
import GlassPanel from "@/components/libro/GlassPanel";
import FilterButton from "@/components/libro/FilterButton";
import SearchBar from "@/components/libro/SearchBar";
import BookCard from "@/components/libro/BookCard";
import BookModal from "@/components/libro/BookModal";
import { type AvailabilityStatus } from "@/components/libro/AvailabilityBadge";
import { useEffect } from "react";
import { getSectionById, getCategoryById } from "@/data/libraryData";

interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  coverImage: string;
  genre: string;
  section: string;
  rating: string;
  availability: "In Stock" | "Out of Stock";
  availabilityStatus: AvailabilityStatus;
  type: "digital" | "physical";
  isOwned: boolean;
  price?: number;
  currency?: string;
  pdfFilePath?: string;
}

interface CatalogProps {
  onGoToMarketplace: () => void;
}

const Catalog = ({ onGoToMarketplace }: CatalogProps) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sectionFilter, setSectionFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [genreFilter, setGenreFilter] = useState("all");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [readingBook, setReadingBook] = useState<any | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/admin/books?limit=100');
        const data = await response.json();
        
        if (response.ok && data.books) {
          const mappedBooks: Book[] = data.books.map((b: any) => {
            const section = getSectionById(b.section);
            const category = getCategoryById(b.category);
            
            return {
              id: b.id.toString(),
              title: b.title,
              author: b.author,
              description: b.description || "No description available.",
              coverImage: b.cover_image 
                ? (b.cover_image.startsWith('http') ? b.cover_image : `http://localhost:3000${b.cover_image}`)
                : "https://images.unsplash.com/photo-1544947950-fa07a98d237f?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
              genre: category ? category.name : "General",
              section: section ? section.name : "General",
              rating: "★★★★★", // Placeholder
              availability: b.available_copies > 0 ? "In Stock" : "Out of Stock",
              availabilityStatus: b.status || "available",
              type: b.format || "physical",
              isOwned: false, // Default for now
              price: b.price !== undefined && b.price !== null ? parseFloat(b.price) : 0,
              currency: b.currency,
              pdfFilePath: b.pdf_file_path
            };
          });
          setBooks(mappedBooks);
        }
      } catch (error) {
        console.error('Failed to fetch books:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  const toggleFavorite = (bookId: string) => {
    setFavorites((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(bookId)) {
        newFavorites.delete(bookId);
      } else {
        newFavorites.add(bookId);
      }
      return newFavorites;
    });
  };

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const clearFilters = () => {
    setSearchQuery("");
    setSectionFilter("all");
    setAvailabilityFilter("all");
    setGenreFilter("all");
  };

  const filteredBooks = books.filter((book) => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query);
      if (!matchesSearch) return false;
    }

    // Section filter
    if (sectionFilter !== "all" && book.section.toLowerCase() !== sectionFilter) {
      return false;
    }

    // Availability filter
    if (availabilityFilter !== "all" && book.availabilityStatus !== availabilityFilter) {
      return false;
    }

    // Genre filter
    if (genreFilter === "favorites") {
      return favorites.has(book.id);
    }
    if (genreFilter !== "all" && book.genre.toLowerCase() !== genreFilter.toLowerCase()) {
      return false;
    }

    return true;
  });

  const hasActiveFilters = searchQuery || sectionFilter !== "all" || availabilityFilter !== "all" || genreFilter !== "all";

  return (
    <section className="space-y-6 animate-fadeIn">
      <GlassPanel className="p-8">
        <h2 className="text-3xl font-bold mb-6">Visual Catalog</h2>
        
        {/* Search Bar */}
        <div className="mb-4">
          <SearchBar onSearch={handleSearch} placeholder="Search by title or author..." />
        </div>

        {/* Filters */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm font-bold text-muted-foreground mr-2">Section:</span>
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-foreground/5 border border-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            >
              <option value="all">All Sections</option>
              <option value="academic">Academic</option>
              <option value="technology">Technology</option>
              <option value="novels">Novels</option>
            </select>

            <span className="text-sm font-bold text-muted-foreground ml-4 mr-2">Availability:</span>
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-foreground/5 border border-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="borrowed">Borrowed</option>
              <option value="reserved">Reserved</option>
            </select>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="ml-auto flex items-center gap-1 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={16} />
                Clear Filters
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <FilterButton isActive={genreFilter === "all"} onClick={() => setGenreFilter("all")}>
              All Genres
            </FilterButton>
            <FilterButton isActive={genreFilter === "favorites"} onClick={() => setGenreFilter("favorites")}>
              <Heart weight="fill" size={14} className="mr-1 inline" /> Favorites
            </FilterButton>
            <FilterButton isActive={genreFilter === "fiction"} onClick={() => setGenreFilter("fiction")}>
              Fiction
            </FilterButton>
            <FilterButton isActive={genreFilter === "self-help"} onClick={() => setGenreFilter("self-help")}>
              Self-Help
            </FilterButton>
            <FilterButton isActive={genreFilter === "sci-fi"} onClick={() => setGenreFilter("sci-fi")}>
              Sci-Fi
            </FilterButton>
            <FilterButton isActive={genreFilter === "technology"} onClick={() => setGenreFilter("technology")}>
              Technology
            </FilterButton>
          </div>
        </div>
      </GlassPanel>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {filteredBooks.map((book) => (
          <BookCard
            key={book.id}
            id={book.id}
            title={book.title}
            author={book.author}
            coverImage={book.coverImage}
            genre={book.genre}
            rating={book.rating}
            availability={book.availability}
            availabilityStatus={book.availabilityStatus}
            isFavorite={favorites.has(book.id)}
            price={book.price}
            currency={book.currency}
            type={book.type}
            onRead={() => setReadingBook(book)}
            onOpenDetails={() => setSelectedBook(book)}
          />
        ))}
      </div>

      {filteredBooks.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No books found matching your filters.</p>
        </div>
      )}

      {selectedBook && (
        <BookModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
          onGoToMarketplace={onGoToMarketplace}
        />
      )}
      
      {readingBook && (
        <PDFReader 
            book={readingBook} 
            onClose={() => setReadingBook(null)} 
        />
      )}
    </section>
  );
};

export default Catalog;
