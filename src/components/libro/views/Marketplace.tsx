
import { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import GlassPanel from "@/components/libro/GlassPanel";
import TabButton from "@/components/libro/TabButton";
import BorrowingBag from "@/components/libro/BorrowingBag";
import PDFReader from "@/components/libro/PDFReader";
import { Book as BookIcon, DownloadSimple, ShoppingCart, CheckCircle } from "@phosphor-icons/react";
import { Book } from "@/types/bookManagement";
import { useNavigate } from "react-router-dom";

const Marketplace = () => {
  const { userName, userEmail, borrowingBag, clearBag, userId } = useApp();
  const navigate = useNavigate();

  // State
  const [activeTab, setActiveTab] = useState<"borrow" | "buy">("borrow");
  const [readingBook, setReadingBook] = useState<Book | null>(null);
  
  // Borrow Tab State
  const [pickupDate, setPickupDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Buy/Digital Tab State
  const [digitalBooks, setDigitalBooks] = useState<Book[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [purchaseData, setPurchaseData] = useState({
    street: "",
    city: "",
    zipCode: "",
    cardNumber: "",
    expiryDate: "",
    cvc: ""
  });
  const [isDownloading, setIsDownloading] = useState(false);

  // Generate member ID from email (mock implementation)
  const memberId = `MEM-${userEmail.substring(0, 5).toUpperCase()}-${Date.now().toString().slice(-4)}`;

  // Handlers
  const handleRead = (book: Book, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setReadingBook(book);
  };

  const handleDownloadOnly = (book: Book, e?: React.MouseEvent) => {
    e?.stopPropagation();
    // Re-use logic for simple download trigger
    const element = document.createElement("a");
    const file = new Blob(["Mock digital content for " + book.title], {type: 'application/pdf'});
    element.href = URL.createObjectURL(file);
    element.download = `${book.title.toLowerCase().replace(/ /g, '_')}.pdf`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const deleteDownload = () => {
    // Helper if needed
  };

  const triggerDownload = () => {
       setIsDownloading(true);
      
      // If book has a real PDF path, we could redirect there, but for now mocked download
      // In a real app, use: window.location.href = data.downloadUrl;
      setTimeout(() => {
        const element = document.createElement("a");
        const file = new Blob(["Mock digital content for " + selectedBook!.title], {type: 'application/pdf'});
        element.href = URL.createObjectURL(file);
        element.download = `${selectedBook!.title.toLowerCase().replace(/ /g, '_')}.pdf`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        setIsDownloading(false);
        
        // Reset form & view
        setPurchaseData({
            street: "",
            city: "",
            zipCode: "",
            cardNumber: "",
            expiryDate: "",
            cvc: ""
          });
          setSelectedBook(null); // Go back to grid
      }, 1500);
  };

  const handlePurchaseInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPurchaseData(prev => ({ ...prev, [name]: value }));
  };

  const handlePurchase = async () => {
    if (!selectedBook) return;

    // Check if Free
    if (selectedBook.price === 0) {
        setReadingBook(selectedBook);
        return;
    }

    // Basic validation for Paid Books
    if (!purchaseData.street || !purchaseData.cardNumber || !purchaseData.cvc) {
      setError("Please fill in all payment and billing details.");
      return;
    }

    if (!userId) {
      setError("User ID not found. Please log out and log in again.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(`/api/user/payments/process?userId=${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: selectedBook.id,
          amount: selectedBook.price || 0, // Ensure price is sent
          paymentMethod: 'credit_card',
          cardNumber: purchaseData.cardNumber,
          billingAddress: {
            street: purchaseData.street,
            city: purchaseData.city,
            zip: purchaseData.zipCode
          }
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Payment failed');
      }

      // Success
      alert('✓ Payment successful! Your download will start automatically.');
      triggerDownload();

    } catch (error: any) {
      console.error('Purchase error:', error);
      setError(error.message || 'Payment processing failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitBorrowing = async () => {
    if (borrowingBag.length === 0) {
      setError("Your borrowing bag is empty. Please add books from the catalog first.");
      return;
    }

    if (!pickupDate) {
      setError("Please select a pickup date.");
      return;
    }

    if (!userId) {
      setError("User ID not found. Please log out and log in again.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      // Prepare books data for API
      const booksData = borrowingBag.map(b => ({
        bookId: b.id,
        duration: b.duration
      }));

      const response = await fetch(`/api/user/loans/request?userId=${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          books: booksData,
          pickupDate
        })
      });

      let data;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        data = await response.json();
      } else {
        const text = await response.text();
        console.error("Non-JSON response:", text);
        throw new Error(`Server Error: ${response.status} ${response.statusText}`);
      }

      if (response.ok) {
        alert(
          `✓ Borrowing request submitted successfully!\n\n` +
          `Books: ${borrowingBag.length}\n` +
          `Pickup Date: ${pickupDate}\n\n` +
          `The librarian will review and approve your request shortly.`
        );
        clearBag();
        setPickupDate("");
        
        // Navigate to history page to see the request
        setTimeout(() => navigate('/history'), 1000);
      } else {
        setError(data.message || 'Failed to submit borrowing request');
      }
    } catch (error: any) {
      console.error('Error submitting borrowing request:', error);
      setError(error.message || 'Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getTotalDuration = () => {
    if (borrowingBag.length === 0) return 0;
    return Math.max(...borrowingBag.map(b => b.duration));
  };

  // Fetch Digital Books
  useEffect(() => {
    const fetchBooks = async () => {
        try {
            setLoadingBooks(true);
            const response = await fetch('/api/admin/books?format=digital');
            const data = await response.json();
            if (data.books) {
                // Map snake_case DB fields to camelCase Book type and handle data types
                const mappedBooks: Book[] = data.books.map((b: any) => ({
                    id: b.id,
                    title: b.title,
                    author: b.author,
                    isbn: b.isbn,
                    coverImage: b.cover_image,
                    price: typeof b.price === 'string' ? parseFloat(b.price) : b.price,
                    currency: b.currency,
                    description: b.description,
                    language: b.language,
                    publicationYear: b.publication_year,
                    sectionId: b.section,
                    categoryId: b.category,
                    status: b.status,
                    format: b.format,
                    totalCopies: b.total_copies,
                    availableCopies: b.available_copies,
                    libraryBranch: b.library_branch,
                    shelfNumber: b.shelf_location,
                    copyId: b.copy_id,
                    pdfFilePath: b.pdf_file_path,
                    keywords: typeof b.keywords === 'string' ? JSON.parse(b.keywords || '[]') : (b.keywords || []),
                    createdAt: new Date(b.created_at),
                    updatedAt: new Date(b.updated_at)
                }));
                setDigitalBooks(mappedBooks);
            }
        } catch (err) {
            console.error("Failed to fetch digital books", err);
        } finally {
            setLoadingBooks(false);
        }
    };

    if (activeTab === "buy") {
        fetchBooks();
    }
  }, [activeTab]);

  return (
    <section className="space-y-6 animate-fadeIn transition-all duration-300">
      <GlassPanel className="p-8 flex flex-col md:flex-row justify-between items-center gap-4 bg-gradient-to-r from-transparent to-primary/5">
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">Marketplace</h2>
          <p className="text-muted-foreground mt-1">
            {activeTab === 'buy' ? 'Purchase and download premium digital content.' : 'Borrow physical books from our library.'}
          </p>
        </div>
        <div className="flex bg-foreground/5 p-1 rounded-xl shadow-inner">
          <TabButton isActive={activeTab === "borrow"} onClick={() => setActiveTab("borrow")}>
            Borrow (Physical)
          </TabButton>
          <TabButton isActive={activeTab === "buy"} onClick={() => { 
                setActiveTab("buy"); 
                setSelectedBook(null); // Reset detail view when switching
          }}>
            Buy (Digital)
          </TabButton>
        </div>
      </GlassPanel>

      {/* --- BORROW TAB --- */}
      {activeTab === "borrow" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Member Information */}
            <GlassPanel className="p-8 hover:shadow-lg transition-shadow duration-300">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <span className="w-1 h-6 bg-primary rounded-full"></span>
                Member Information
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-muted-foreground block mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={userName}
                    readOnly
                    className="w-full p-4 rounded-xl bg-foreground/5 border border-border text-muted-foreground cursor-not-allowed font-medium"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-muted-foreground block mb-2">
                    Member ID
                  </label>
                  <input
                    type="text"
                    value={memberId}
                    readOnly
                    className="w-full p-4 rounded-xl bg-foreground/5 border border-border text-muted-foreground cursor-not-allowed font-medium"
                  />
                </div>
              </div>
            </GlassPanel>

            {/* Reservation Details */}
            <GlassPanel className="p-8 hover:shadow-lg transition-shadow duration-300">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <span className="w-1 h-6 bg-primary rounded-full"></span>
                Reservation Details
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-muted-foreground block mb-2">
                    Pickup Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full p-4 rounded-xl bg-background/50 border border-border focus:outline-none focus:ring-2 focus:ring-primary transition-all shadow-sm"
                  />
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <span className="i-ph-info text-primary"></span>
                  Please select a date when you'll collect the books from the library
                </p>
              </div>
            </GlassPanel>

            {/* Borrowing Bag */}
            {borrowingBag.length > 0 && <BorrowingBag />}

            {/* Error Message */}
            {error && (
              <GlassPanel className="p-4 bg-failed/10 border border-failed/30 animate-pulse">
                <p className="text-sm text-failed font-semibold text-center">{error}</p>
              </GlassPanel>
            )}
          </div>

          {/* Summary Panel */}
          <div>
            <GlassPanel className="p-8 sticky top-4 border-t-4 border-t-primary shadow-xl">
              <h3 className="text-lg font-bold mb-6 pb-4 border-b border-border">Reservation Summary</h3>
              <div className="space-y-4 text-sm mb-8">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Member</span>
                  <span className="font-bold text-base">{userName.split(" ")[0]}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Books Selected</span>
                  <span className="font-bold text-base px-2 py-0.5 bg-foreground/5 rounded">{borrowingBag.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Max Duration</span>
                  <span className="font-bold text-base">{getTotalDuration()} Days</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Pickup Date</span>
                  <span className="font-bold text-base text-primary">{pickupDate || "Not set"}</span>
                </div>
              </div>
              <button 
                onClick={handleSubmitBorrowing}
                disabled={borrowingBag.length === 0 || !pickupDate || submitting}
                className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {submitting ? 'Submitting...' : 'Confirm Borrowing Request'}
              </button>
              {borrowingBag.length === 0 && (
                <p className="text-xs text-muted-foreground mt-4 text-center italic">
                  Add books from the catalog to get started
                </p>
              )}
            </GlassPanel>
          </div>
        </div>
      )}

      {/* --- BUY TAB --- */}
      {activeTab === "buy" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full">
            
            {/* If NO book is selected, show Grid */}
            {!selectedBook ? (
                <div className="lg:col-span-3">
                    {loadingBooks ? (
                        <div className="flex flex-col items-center justify-center py-20">
                             <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                             <p className="text-muted-foreground">Loading digital library...</p>
                         </div>
                    ) : digitalBooks.length === 0 ? (
                         <GlassPanel className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center">
                             <div className="p-4 bg-muted rounded-full mb-4">
                                 <BookIcon size={32} weight="duotone" />
                             </div>
                             <h3 className="text-xl font-bold mb-2">No Digital Books Available</h3>
                             <p className="max-w-md mx-auto">
                                 Check back later for our digital collection. 
                                 Make sure to add books with "Digital" format in the Admin panel.
                             </p>
                         </GlassPanel>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {digitalBooks.map(book => (
                                <GlassPanel 
                                    key={book.id} 
                                    className="p-4 group cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all duration-300 relative overflow-hidden flex flex-col"
                                    onClick={() => setSelectedBook(book)}
                                >
                                    <div className="aspect-[2/3] bg-muted mb-4 rounded-lg overflow-hidden relative">
                                        {book.coverImage ? (
                                            <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-accent/20 text-accent-foreground font-bold text-lg p-4 text-center">
                                                {book.title}
                                            </div>
                                        )}
                                        <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded shadow">
                                            {book.format === 'digital' ? 'PDF' : 'BOOK'}
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-lg line-clamp-1 mb-1" title={book.title}>{book.title}</h4>
                                        <p className="text-sm text-muted-foreground mb-3">{book.author}</p>
                                    </div>
                                    
                                    <div className="flex items-center justify-between mt-auto">
                                        <span className={`font-bold text-lg ${book.price === 0 ? 'text-success' : 'text-primary'}`}>
                                            {book.price === 0 ? 'FREE' : `$${book.price?.toFixed(2) || '0.00'}`}
                                        </span>
                                        
                                        {/* Action Buttons */}
                                        {book.price === 0 ? (
                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={(e) => handleRead(book, e)}
                                                    className="p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-white transition-colors"
                                                    title="Read Now"
                                                >
                                                    <BookIcon size={20} weight="bold" />
                                                </button>
                                                <button 
                                                    onClick={(e) => handleDownloadOnly(book, e)}
                                                    className="p-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/80 transition-colors"
                                                    title="Download"
                                                >
                                                    <DownloadSimple size={20} weight="bold" />
                                                </button>
                                            </div>
                                        ) : (
                                            <button className="p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-white transition-colors">
                                                <ShoppingCart size={20} weight="bold" />
                                            </button>
                                        )}
                                    </div>
                                </GlassPanel>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <>
                {/* CHECKOUT UI (If book selected) */}
                <div className="lg:col-span-2 space-y-6 animate-slideUp">
                    <button 
                        onClick={() => setSelectedBook(null)}
                        className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-2"
                    >
                        ← Back to Digital Library
                    </button>

                    <GlassPanel className="p-8">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <span className="w-1 h-6 bg-green-500 rounded-full"></span>
                        Digital Checkout
                    </h3>
                    <div className="space-y-8">
                        {/* Product Card */}
                        <div className="flex gap-6 p-6 border border-border rounded-2xl bg-gradient-to-br from-background/50 to-background/20 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-2 bg-green-500 text-white text-xs font-bold rounded-bl-xl">
                            INSTANT DOWNLOAD
                        </div>
                        <div
                            className="w-24 h-36 bg-muted rounded-lg bg-cover bg-center shadow-md group-hover:scale-105 transition-transform duration-300"
                            style={{
                            backgroundImage: selectedBook.coverImage ? `url('${selectedBook.coverImage}')` : undefined,
                            }}
                        >
                            {!selectedBook.coverImage && <div className="w-full h-full bg-accent/20" />}
                        </div>
                        <div className="flex-1 flex flex-col justify-center">
                            <h4 className="font-bold text-2xl mb-1">{selectedBook.title}</h4>
                            <p className="text-sm text-muted-foreground mb-4">by {selectedBook.author} • Digital (PDF)</p>
                            <div className={`font-bold text-3xl flex items-baseline gap-1 ${selectedBook.price === 0 ? 'text-success' : 'text-primary'}`}>
                                <span>{selectedBook.price === 0 ? 'FREE' : `$${selectedBook.price?.toFixed(2)}`}</span>
                                {selectedBook.price !== 0 && <span className="text-sm text-muted-foreground font-normal">{selectedBook.currency || 'USD'}</span>}
                            </div>
                        </div>
                        </div>

                        {/* Payment/Billing Form - ONLY SHOW IF NOT FREE */}
                        {selectedBook.price !== 0 && (
                            <>
                                {/* Billing Address Form */}
                                <div className="space-y-4">
                                <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                    <span className="i-ph-map-pin"></span> Billing Address
                                </h4>
                                <input
                                    type="text"
                                    name="street"
                                    value={purchaseData.street}
                                    onChange={handlePurchaseInputChange}
                                    placeholder="Street Address"
                                    className="w-full p-4 rounded-xl bg-background/50 border border-border focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <input
                                    type="text"
                                    name="city"
                                    value={purchaseData.city}
                                    onChange={handlePurchaseInputChange}
                                    placeholder="City"
                                    className="w-full p-4 rounded-xl bg-background/50 border border-border focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                                    />
                                    <input
                                    type="text"
                                    name="zipCode"
                                    value={purchaseData.zipCode}
                                    onChange={handlePurchaseInputChange}
                                    placeholder="ZIP Code"
                                    className="w-full p-4 rounded-xl bg-background/50 border border-border focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                                    />
                                </div>
                                </div>

                                {/* Payment Details Form */}
                                <div className="space-y-4">
                                <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                    <span className="i-ph-credit-card"></span> Payment Details
                                </h4>
                                <div className="relative">
                                    <input
                                    type="text"
                                    name="cardNumber"
                                    value={purchaseData.cardNumber}
                                    onChange={handlePurchaseInputChange}
                                    placeholder="Card Number"
                                    className="w-full p-4 pl-12 rounded-xl bg-background/50 border border-border focus:outline-none focus:ring-2 focus:ring-green-500 transition-all font-mono"
                                    />
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 256 256"><path fill="currentColor" d="M224 48H32a16 16 0 0 0-16 16v128a16 16 0 0 0 16 16h192a16 16 0 0 0 16-16V64a16 16 0 0 0-16-16m0 16v32H32V64Zm0 128H32v-64h192v64"/></svg>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <input
                                    type="text"
                                    name="expiryDate"
                                    value={purchaseData.expiryDate}
                                    onChange={handlePurchaseInputChange}
                                    placeholder="MM/YY"
                                    className="w-full p-4 rounded-xl bg-background/50 border border-border focus:outline-none focus:ring-2 focus:ring-green-500 transition-all font-mono"
                                    />
                                    <input
                                    type="text"
                                    name="cvc"
                                    value={purchaseData.cvc}
                                    onChange={handlePurchaseInputChange}
                                    placeholder="CVC"
                                    className="w-full p-4 rounded-xl bg-background/50 border border-border focus:outline-none focus:ring-2 focus:ring-green-500 transition-all font-mono"
                                    />
                                </div>
                                </div>
                            </>
                        )}
                    </div>
                    </GlassPanel>

                    {/* Error Message */}
                    {error && (
                    <GlassPanel className="p-4 bg-failed/10 border border-failed/30 animate-pulse">
                        <p className="text-sm text-failed font-semibold text-center">{error}</p>
                    </GlassPanel>
                    )}
                </div>

                <div className="lg:col-span-1">
                    <GlassPanel className={`p-8 sticky top-4 border-t-4 ${selectedBook.price === 0 ? 'border-t-success' : 'border-t-green-500'} shadow-xl`}>
                    <h3 className="text-lg font-bold mb-6 pb-4 border-b border-border">Order Summary</h3>
                    <div className="space-y-4 text-sm mb-8">
                        <div className="flex justify-between">
                        <span className="text-muted-foreground">{selectedBook.price === 0 ? 'Item' : 'Subtotal'}</span>
                        <span className="font-medium">{selectedBook.price === 0 ? 'Free Digital Book' : `$${selectedBook.price?.toFixed(2)}`}</span>
                        </div>
                        {selectedBook.price !== 0 && (
                            <div className="flex justify-between">
                            <span className="text-muted-foreground">Tax</span>
                            <span className="font-medium">${(selectedBook.price! * 0.1).toFixed(2)}</span>
                            </div>
                        )}
                        <div className={`flex justify-between font-bold text-xl pt-4 border-t border-dashed border-border mt-2`}>
                        <span>Total</span>
                        <span className={selectedBook.price === 0 ? 'text-success' : 'text-green-500'}>
                            {selectedBook.price === 0 ? 'FREE' : `$${(selectedBook.price! * 1.1).toFixed(2)}`}
                        </span>
                        </div>
                    </div>
                    <button 
                        onClick={handlePurchase}
                        disabled={submitting || isDownloading}
                        className={`w-full py-4 rounded-xl font-bold shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden ${
                            selectedBook.price === 0 
                            ? 'bg-success text-success-foreground hover:bg-success/90 shadow-success/20' 
                            : 'bg-green-600 text-white hover:bg-green-500 shadow-green-900/20 hover:shadow-green-500/25'
                        }`}
                    >
                        <div className="relative z-10 flex items-center justify-center gap-2">
                            {submitting ? 'Processing...' : isDownloading ? (
                                <>
                                    <DownloadSimple className="animate-bounce" weight="bold" />
                                    Downloading...
                                </>
                            ) : (
                                <>
                                    {selectedBook.price === 0 ? <BookIcon weight="bold" /> : <CheckCircle weight="bold" />}
                                    {selectedBook.price === 0 ? 'Read Now' : 'Pay Now'}
                                </>
                            )}
                        </div>
                    </button>
                    <div className="text-center mt-4">
                        <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                            <span className="i-ph-lock-key-fill"></span>
                            Secure SSL Encryption
                        </p>
                    </div>
                    </GlassPanel>
                </div>
                </>
            )}
        </div>
      )}

      {/* PDF Reader Modal */}
      {readingBook && (
        <PDFReader 
            book={readingBook} 
            onClose={() => setReadingBook(null)} 
        />
      )}
    </section>
  );
};

export default Marketplace;
