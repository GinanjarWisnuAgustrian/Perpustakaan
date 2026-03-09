import { X, Book, MapPin, Calendar, QrCode, User, Clock, Tag, FilePdf } from "@phosphor-icons/react";
import GlassPanel from "@/components/libro/GlassPanel";
import { Book as BookType, BookStatus } from "@/types/bookManagement";
import { getSectionById, getCategoryById } from "@/data/libraryData";

interface BookDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: BookType;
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

const BookDetailsModal = ({ isOpen, onClose, book }: BookDetailsModalProps) => {
  if (!isOpen) return null;

  const section = getSectionById(book.sectionId);
  const category = getCategoryById(book.categoryId);

  return (
    <div className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <GlassPanel className="w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl">
              <Book className="w-6 h-6 text-primary" weight="duotone" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Book Details</h2>
              <p className="text-sm text-muted-foreground">Complete book information</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-foreground/5 rounded-xl transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Book Cover */}
            <div className="flex-shrink-0">
              <div className="w-48 h-64 bg-gradient-to-br from-primary/20 to-accent rounded-2xl overflow-hidden shadow-lg">
                {book.coverImage ? (
                  <img 
                    src={book.coverImage} 
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Book className="w-16 h-16 text-primary/40" weight="duotone" />
                  </div>
                )}
              </div>
              
              {/* QR Code */}
              <div className="mt-4 p-4 bg-background rounded-xl border border-border text-center">
                <QrCode className="w-24 h-24 mx-auto text-foreground" weight="duotone" />
                <p className="text-xs text-muted-foreground mt-2">Scan for quick access</p>
              </div>
            </div>

            {/* Book Info */}
            <div className="flex-1 space-y-6">
              {/* Title & Author */}
              <div>
                <h3 className="text-2xl font-bold mb-1">{book.title}</h3>
                <p className="text-lg text-muted-foreground flex items-center gap-2">
                  <User weight="duotone" />
                  {book.author}
                </p>
              </div>

              {/* Status & Format */}
              <div className="flex gap-3">
                <span className={`text-sm font-bold px-3 py-1.5 rounded-full ${statusStyles[book.status]}`}>
                  {statusLabels[book.status]}
                </span>
                <span className={`text-sm font-bold px-3 py-1.5 rounded-full ${
                  book.format === 'physical' 
                    ? 'bg-background border border-border text-foreground' 
                    : 'bg-primary/10 text-primary'
                }`}>
                  {book.format === 'physical' ? '📚 Physical' : '💻 Digital'}
                </span>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-accent/50 rounded-xl">
                  <p className="text-xs text-muted-foreground mb-1">ISBN</p>
                  <p className="font-semibold">{book.isbn}</p>
                </div>
                <div className="p-4 bg-accent/50 rounded-xl">
                  <p className="text-xs text-muted-foreground mb-1">Language</p>
                  <p className="font-semibold">{book.language}</p>
                </div>
                <div className="p-4 bg-accent/50 rounded-xl">
                  <p className="text-xs text-muted-foreground mb-1">Publication Year</p>
                  <p className="font-semibold flex items-center gap-1">
                    <Calendar weight="duotone" size={16} />
                    {book.publicationYear}
                  </p>
                </div>
                <div className="p-4 bg-accent/50 rounded-xl">
                  <p className="text-xs text-muted-foreground mb-1">Copies</p>
                  <p className="font-semibold">{book.availableCopies} / {book.totalCopies} available</p>
                </div>
                <div className="p-4 bg-accent/50 rounded-xl">
                  <p className="text-xs text-muted-foreground mb-1">Price</p>
                  <p className="font-semibold">{book.price ? `${book.price} ${book.currency || 'USD'}` : 'Free'}</p>
                </div>
              </div>

              {/* PDF Download */}
              {book.pdfFilePath && (
                <div className="mt-2">
                  <a 
                    href={`http://localhost:3000${book.pdfFilePath}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl font-medium hover:bg-red-100 transition-colors w-full justify-center"
                  >
                    <FilePdf size={20} weight="duotone" />
                    Download Book PDF
                  </a>
                </div>
              )}

              {/* Location */}
              <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
                <p className="text-sm font-semibold text-primary mb-2 flex items-center gap-2">
                  <MapPin weight="duotone" />
                  Library Location
                </p>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Branch</p>
                    <p className="font-medium">{book.libraryBranch || '-'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Shelf</p>
                    <p className="font-medium">{book.shelfNumber || '-'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Copy ID</p>
                    <p className="font-medium">{book.copyId || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Classification */}
              <div className="p-4 bg-accent/50 rounded-xl">
                <p className="text-sm font-semibold mb-2">Classification</p>
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-background rounded-full text-sm border border-border">
                    {section?.name || 'Unknown Section'}
                  </span>
                  <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                    {category?.name || 'Unknown Category'}
                  </span>
                </div>
              </div>

              {/* Description */}
              {book.description && (
                <div>
                  <p className="text-sm font-semibold mb-2">Description</p>
                  <p className="text-muted-foreground">{book.description}</p>
                </div>
              )}

              {/* Keywords */}
              {book.keywords && book.keywords.length > 0 && (
                <div>
                  <p className="text-sm font-semibold mb-2 flex items-center gap-1">
                    <Tag weight="duotone" size={16} />
                    Keywords
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {book.keywords.map((keyword, index) => (
                      <span 
                        key={index} 
                        className="px-3 py-1 bg-accent text-accent-foreground rounded-full text-sm"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Activity Log */}
              <div className="p-4 bg-muted/50 rounded-xl">
                <p className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Clock weight="duotone" />
                  Activity Log
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Created</span>
                    <span>{new Date(book.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Last Updated</span>
                    <span>{new Date(book.updatedAt).toLocaleDateString()}</span>
                  </div>
                  {book.createdBy && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Added by</span>
                      <span>{book.createdBy}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-all"
          >
            Close
          </button>
        </div>
      </GlassPanel>
    </div>
  );
};

export default BookDetailsModal;
