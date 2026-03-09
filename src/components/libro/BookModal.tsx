import { X, BookOpen, DownloadSimple, ShoppingCart, LockKey, Calendar } from "@phosphor-icons/react";
import { useState } from "react";
import { useApp, type BookInBag } from "@/context/AppContext";
import { type AvailabilityStatus } from "@/components/libro/AvailabilityBadge";

interface BookModalProps {
  book: {
    id: string;
    title: string;
    author: string;
    description: string;
    coverImage: string;
    isOwned: boolean;
    type?: "digital" | "physical";
    availabilityStatus?: AvailabilityStatus;
    price?: number;
    currency?: string;
    pdfFilePath?: string;
  };
  onClose: () => void;
  onGoToMarketplace: () => void;
}

const BookModal = ({ book, onClose, onGoToMarketplace }: BookModalProps) => {
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const { addToBag } = useApp();
  const bookType = book.type || "digital";
  const availability = book.availabilityStatus || "available";

  const handleBuyClick = () => {
    onClose();
    onGoToMarketplace();
  };

  const handleRequestLoan = () => {
    const bookData: BookInBag = {
      id: book.id,
      title: book.title,
      author: book.author,
      coverImage: book.coverImage,
      duration: 14,
    };
    addToBag(bookData);
    onClose();
    onGoToMarketplace();
  };

  if (isReaderOpen) {
    return (
      <div className="fixed inset-0 z-[200] bg-background flex flex-col">
        <div className="h-16 border-b border-border flex items-center justify-between px-6 glass-panel">
          <button
            onClick={() => setIsReaderOpen(false)}
            className="flex items-center gap-2 font-bold text-muted-foreground hover:text-foreground"
          >
            ← Back
          </button>
          <span className="font-bold text-lg">Reader Mode</span>
          <div className="w-20" />
        </div>
        <div className="flex-1 overflow-y-auto p-8 md:p-16 max-w-4xl mx-auto text-lg leading-loose">
          <h1 className="text-4xl font-bold mb-8 text-center">{book.title}</h1>
          <p className="text-muted-foreground mb-4">by {book.author}</p>
          <div className="prose dark:prose-invert">
            <h2 className="text-2xl font-bold mt-8 mb-4">Chapter 1</h2>
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor 
              incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud 
              exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            </p>
            <p className="mt-4">
              Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu 
              fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in 
              culpa qui officia deserunt mollit anim id est laborum.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="glass-panel p-8 rounded-3xl max-w-2xl w-full flex flex-col md:flex-row gap-8 relative bg-background"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-2xl text-muted-foreground hover:text-foreground"
        >
          <X size={24} />
        </button>
        
        <img
          src={book.coverImage}
          alt={book.title}
          className="w-48 h-72 object-cover rounded-xl shadow-lg mx-auto md:mx-0"
        />
        
        <div className="flex-1">
          <h2 className="text-3xl font-bold mb-2">{book.title}</h2>
          <p className="text-lg text-muted-foreground mb-4">{book.author}</p>
          <p className="text-sm text-muted-foreground mb-6 leading-relaxed">{book.description}</p>
          
          <div className="flex flex-wrap gap-3">
            {bookType === "digital" ? (
              book.isOwned ? (
                <>
                  <button
                    onClick={() => setIsReaderOpen(true)}
                    className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-bold shadow-md hover:opacity-90 flex items-center gap-2"
                  >
                    <BookOpen weight="bold" size={18} /> Read Online
                  </button>
                  {book.pdfFilePath && (
                    <a 
                      href={`http://localhost:3000${book.pdfFilePath}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-2 border border-border rounded-lg font-bold hover:bg-muted flex items-center gap-2"
                    >
                      <DownloadSimple weight="bold" size={18} /> Download PDF
                    </a>
                  )}
                </>
              ) : (
                <>
                  <button
                    onClick={handleBuyClick}
                    className="px-6 py-2 bg-success-foreground text-white rounded-lg font-bold shadow-md hover:opacity-90 flex items-center gap-2"
                  >
                    <ShoppingCart weight="bold" size={18} /> 
                    Buy Digital {book.price ? `(${book.price} ${book.currency || 'USD'})` : '(Free)'}
                  </button>
                  <span className="text-xs text-failed-foreground font-bold flex items-center">
                    <LockKey weight="fill" size={14} className="mr-1" /> Access Locked
                  </span>
                </>
              )
            ) : (
              // Physical book
              availability === "available" ? (
                <button
                  onClick={handleRequestLoan}
                  className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-bold shadow-md hover:opacity-90 flex items-center gap-2"
                >
                  <Calendar weight="bold" size={18} /> Request Loan
                </button>
              ) : availability === "borrowed" ? (
                <button
                  onClick={handleRequestLoan}
                  className="px-6 py-2 bg-pending text-pending-foreground rounded-lg font-bold shadow-md hover:opacity-90 flex items-center gap-2"
                >
                  <Calendar weight="bold" size={18} /> Reserve Book
                </button>
              ) : (
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                  <LockKey weight="fill" size={16} />
                  <span>This book is currently reserved by another member</span>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookModal;
