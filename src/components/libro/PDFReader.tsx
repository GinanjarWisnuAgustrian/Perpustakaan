import { X, DownloadSimple, BookOpen } from "@phosphor-icons/react";
import { useEffect } from "react";
import GlassPanel from "@/components/libro/GlassPanel";
import { Book } from "@/types/bookManagement";

interface PDFReaderProps {
  book: Book;
  onClose: () => void;
}

const PDFReader = ({ book, onClose }: PDFReaderProps) => {
  // Prevent scrolling on body when modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  const getPdfUrl = () => {
    if (!book.pdfFilePath) return "";
    
    let path = book.pdfFilePath;
    // If it's a full URL, use it
    if (path.startsWith('http')) return path;
    
    // If it's backslashes (Windows), replace with forward slashes
    path = path.replace(/\\/g, '/');
    
    // Ensure it starts with /
    if (!path.startsWith('/')) {
        path = '/' + path;
    }
    
    // If path doesn't look like it's in uploads, assume it needs the prefix
    // (This handles cases where DB might just store filename)
    if (!path.includes('/uploads/')) {
        path = `/uploads/books/${path.split('/').pop()}`;
    }
    
    return path;
  };

  const handleDownload = () => {
    const url = getPdfUrl();
    if (url) {
        const link = document.createElement('a');
        link.href = url;
        link.download = `${book.title.replace(/\s+/g, '_')}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } else {
        // Mock fallback
        const element = document.createElement("a");
        const file = new Blob(["Mock digital content for " + book.title], {type: 'application/pdf'});
        element.href = URL.createObjectURL(file);
        element.download = `${book.title.toLowerCase().replace(/ /g, '_')}.pdf`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    }
  };

  const pdfUrl = getPdfUrl();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-md animate-fadeIn">
      <div className="w-full h-full flex flex-col max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-4 p-4 rounded-xl bg-background/50 border border-border backdrop-blur-sm shadow-sm">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 text-primary rounded-lg">
                    <BookOpen size={24} weight="duotone" />
                </div>
                <div>
                    <h2 className="font-bold text-lg leading-tight">{book.title}</h2>
                    <p className="text-xs text-muted-foreground">{book.author}</p>
                </div>
            </div>
            
            <div className="flex items-center gap-2">
                <button 
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg transition-colors text-sm font-medium"
                >
                    <DownloadSimple size={18} weight="bold" />
                    <span className="hidden sm:inline">Download</span>
                </button>
                <button 
                    onClick={onClose}
                    className="p-2 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-lg transition-colors"
                >
                    <X size={24} />
                </button>
            </div>
        </div>

        {/* Reader Area */}
        <GlassPanel className="flex-1 overflow-hidden relative bg-white/5 border-border shadow-2xl">
            {pdfUrl ? (
                 <div className="w-full h-full flex flex-col bg-white">
                     <object
                        data={pdfUrl}
                        type="application/pdf"
                        className="flex-1 w-full h-full"
                        title={book.title}
                     >
                        <div className="flex flex-col items-center justify-center h-full space-y-4 p-8 text-center bg-gray-50">
                            <p className="text-lg text-gray-700 font-medium">Unable to display PDF directly.</p>
                            <a 
                                href={pdfUrl} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-bold shadow-lg"
                            >
                                Download / Open PDF
                            </a>
                        </div>
                     </object>
                 </div>
            ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
                    <BookOpen size={64} weight="thin" className="mb-4 opacity-50" />
                    <h3 className="text-xl font-medium mb-2">Mock Reader Mode</h3>
                    <p className="max-w-md">
                        In a real application, this would display the PDF file located at <b>{book.pdfFilePath || "path/to/file.pdf"}</b>. 
                        <br/>
                        For this demo, imagine a beautiful PDF reader interface here.
                    </p>
                    <button 
                        onClick={handleDownload}
                        className="mt-6 text-primary hover:underline"
                    >
                        Download file to view locally
                    </button>
                </div>
            )}
        </GlassPanel>
      </div>
    </div>
  );
};

export default PDFReader;
