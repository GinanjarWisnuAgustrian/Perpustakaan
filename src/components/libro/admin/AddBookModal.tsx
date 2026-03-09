import { useState, useEffect } from "react";
import { X, Upload, Plus, FloppyDisk, Book, Tag, Image, FilePdf } from "@phosphor-icons/react";
import { toast } from "sonner";
import GlassPanel from "@/components/libro/GlassPanel";
import { BookFormData, BookStatus, BookFormat, Category } from "@/types/bookManagement";
import { sectionsData, getCategoriesBySection } from "@/data/libraryData";
import { CheckCircle, CircleNotch, Warning } from "@phosphor-icons/react";

interface AddBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: BookFormData, addAnother: boolean) => void;
  preselectedCategoryId?: string;
  editingBook?: BookFormData;
}

const initialFormData: BookFormData = {
  coverImage: "",
  title: "",
  author: "",
  isbn: "",
  language: "English",
  publicationYear: new Date().getFullYear(),
  sectionId: "",
  categoryId: "",
  libraryBranch: "",
  shelfNumber: "",
  copyId: "",
  status: "available",
  format: "physical",
  totalCopies: 1,
  availableCopies: 1,
  description: "",
  keywords: [],
  price: 0,
  currency: "USD",
  pdfFilePath: "",
};

const AddBookModal = ({ isOpen, onClose, onSave, preselectedCategoryId, editingBook }: AddBookModalProps) => {
  const [formData, setFormData] = useState<BookFormData>(initialFormData);
  const [categories, setCategories] = useState<Category[]>([]);
  const [keywordInput, setKeywordInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedPdfFile, setSelectedPdfFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const [uploadProgress, setUploadProgress] = useState<{
    step: 'idle' | 'creating' | 'cover' | 'pdf' | 'done';
    progress: number;
    error?: string;
  }>({ step: 'idle', progress: 0 });

  const isUploading = uploadProgress.step !== 'idle';

  useEffect(() => {
    if (editingBook) {
      setFormData(editingBook);
    } else if (preselectedCategoryId) {
      const category = getCategoriesBySection(preselectedCategoryId);
      if (category.length > 0) {
        setFormData(prev => ({
          ...prev,
          sectionId: category[0].sectionId,
          categoryId: preselectedCategoryId,
        }));
      }
    }
  }, [editingBook, preselectedCategoryId]);

  useEffect(() => {
    if (formData.sectionId) {
      setCategories(getCategoriesBySection(formData.sectionId));
    } else {
      setCategories([]);
    }
  }, [formData.sectionId]);

  // Check Backend Version
  useEffect(() => {
     if (isOpen) {
         fetch('/api/version')
             .then(res => {
                 if (!res.ok) throw new Error("Version check failed");
                 return res.json();
             })
             .then(data => {
                 if (data.version !== '1.1.0') {
                     alert("WARNING: Backend Server seems outdated. Please restart your terminals.");
                 }
             })
             .catch(() => {
                 alert("CRITICAL: Cannot connect to Backend Server. Please ensure 'npm run dev:full' is running and restart it.");
             });
     }
  }, [isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'publicationYear' || name === 'totalCopies' || name === 'availableCopies' || name === 'price'
        ? parseFloat(value) || 0 
        : value
    }));
  };

  const addKeyword = () => {
    if (keywordInput.trim() && !formData.keywords.includes(keywordInput.trim())) {
      setFormData(prev => ({
        ...prev,
        keywords: [...prev.keywords, keywordInput.trim()]
      }));
      setKeywordInput("");
    }
  };

  const removeKeyword = (keyword: string) => {
    setFormData(prev => ({
      ...prev,
      keywords: prev.keywords.filter(k => k !== keyword)
    }));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreviewUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePdfSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedPdfFile(file);
    }
  };

  const uploadThumbnail = async (bookId: number | string): Promise<string | null> => {
    if (!selectedFile) return null;

    try {
      console.log('Uploading thumbnail for book:', bookId);
      const formData = new FormData();
      formData.append('thumbnail', selectedFile);

      const response = await fetch(`/api/admin/books/${bookId}/thumbnail`, {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      if (response.ok) {
        return data.imagePath;
      } else {
        console.error('Thumbnail upload failed:', data.message);
        return null;
      }
    } catch (error) {
      console.error('Error uploading thumbnail:', error);
      return null;
    }
  };

  const uploadPdf = async (bookId: number | string): Promise<string | null> => {
    if (!selectedPdfFile) return null;

    try {
      console.log('Uploading PDF for book:', bookId);
      const formData = new FormData();
      formData.append('pdf', selectedPdfFile);

      const response = await fetch(`/api/admin/books/${bookId}/pdf`, {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      if (response.ok) {
        return data.pdfPath;
      } else {
        console.error('PDF upload failed:', data.message);
        return null;
      }
    } catch (error) {
      console.error('Error uploading PDF:', error);
      return null;
    }
  };

  const handleSubmit = async (addAnother: boolean) => {
    try {
      // 1. Explicit Validation
      const requiredFields = [
        { key: 'title', label: 'Title' },
        { key: 'author', label: 'Author' },
        { key: 'isbn', label: 'ISBN' },
        { key: 'sectionId', label: 'Section' },
        { key: 'categoryId', label: 'Category' }
      ];
      
      const missingFields = requiredFields.filter(field => !formData[field.key as keyof BookFormData]);
      
      if (missingFields.length > 0) {
        toast.error(`Please fill in the following required fields: ${missingFields.map(f => f.label).join(', ')}`);
        return;
      }

      console.log('Submitting book form:', formData);
      setUploadProgress({ step: 'creating', progress: 0 });
      
      const apiData = {
        title: formData.title,
        author: formData.author,
        isbn: formData.isbn,
        section: formData.sectionId,
        category: formData.categoryId,
        description: formData.description,
        language: formData.language,
        publication_year: formData.publicationYear,
        total_copies: formData.totalCopies,
        available_copies: formData.availableCopies,
        status: formData.status,
        format: formData.format,
        shelf_location: formData.shelfNumber,
        price: formData.price,
        currency: formData.currency,
        cover_image: formData.coverImage,
        library_branch: formData.libraryBranch,
        copy_id: formData.copyId,
        keywords: formData.keywords
      };

      console.log('Sending API data:', apiData);

      const response = await fetch('/api/admin/books', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData),
      });

      console.log('Create Book Response Status:', response.status);
      
      let data;
      try {
        data = await response.json();
      } catch (e) {
        console.error("Failed to parse response JSON", e);
        throw new Error(`Server returned status ${response.status} but no JSON. Check server logs.`);
      }

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create book');
      }

      const bookId = data.book.id;
      console.log('Book created with ID:', bookId);
      
      // Update progress
      setUploadProgress({ step: 'creating', progress: 100 });
      await new Promise(r => setTimeout(r, 500)); // Small delay for UX

      let hasUploadErrors = false;
      let uploadErrors = [];

      // 2. Upload thumbnail if selected
      if (selectedFile) {
        setUploadProgress({ step: 'cover', progress: 0 });
        try {
            const thumbResult = await uploadThumbnail(bookId);
            if (!thumbResult) {
                hasUploadErrors = true;
                uploadErrors.push("Cover image upload failed");
            }
            setUploadProgress({ step: 'cover', progress: 100 });
        } catch (e) {
            hasUploadErrors = true;
            uploadErrors.push("Cover image upload error");
        }
        await new Promise(r => setTimeout(r, 500));
      }

      // 3. Upload PDF if selected
      if (selectedPdfFile) {
        setUploadProgress({ step: 'pdf', progress: 0 });
        try {
            const pdfResult = await uploadPdf(bookId);
            if (!pdfResult) {
                hasUploadErrors = true;
                uploadErrors.push("PDF upload failed");
            }
            setUploadProgress({ step: 'pdf', progress: 100 });
        } catch (e) {
            hasUploadErrors = true;
            uploadErrors.push("PDF upload error");
        }
        await new Promise(r => setTimeout(r, 500));
      }
      
      setUploadProgress({ step: 'done', progress: 100 });
      
      if (hasUploadErrors) {
         toast.warning(`Book details saved, but files failed: ${uploadErrors.join(", ")}`);
      } else {
         toast.success("Book successfully added to library!");
      }

      // 4. Notify parent
      onSave(formData, addAnother);

      // Wait a bit before closing/resetting so user sees success
      await new Promise(r => setTimeout(r, 1500));

      // 5. Reset if adding another
      if (addAnother) {
        setFormData({
            ...initialFormData,
            sectionId: formData.sectionId,
            categoryId: formData.categoryId,
            libraryBranch: formData.libraryBranch,
        });
        setSelectedFile(null);
        setSelectedPdfFile(null);
        setPreviewUrl("");
        setUploadProgress({ step: 'idle', progress: 0 });
      } else {
        onClose();
        setUploadProgress({ step: 'idle', progress: 0 });
      }

    } catch (error) {
      console.error('Error creating book:', error);
      setUploadProgress(prev => ({ ...prev, error: error instanceof Error ? error.message : 'Unknown error' }));
      toast.error('Failed to create book');
      // Don't reset uploading immediately so user sees error
    } 
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setKeywordInput("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <GlassPanel className="w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl">
              <Book className="w-6 h-6 text-primary" weight="duotone" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{editingBook ? 'Edit Book' : 'Add New Book'}</h2>
              <p className="text-sm text-muted-foreground">Fill in the book information</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-foreground/5 rounded-xl transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 relative">
          
          {/* Progress Overlay */}
          {isUploading && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-md z-10 flex flex-col items-center justify-center p-8 animate-fadeIn">
               <div className="w-full max-w-md space-y-8">
                  <div className="text-center space-y-2">
                     <h3 className="text-2xl font-bold">
                        {uploadProgress.step === 'done' ? 'Success!' : 
                         uploadProgress.error ? 'Error' : 'Adding Book...'}
                     </h3>
                     <p className="text-muted-foreground">
                        {uploadProgress.step === 'done' ? 'Book has been added to the library.' :
                         uploadProgress.error ? uploadProgress.error : 'Please wait while we process your request.'}
                     </p>
                  </div>

                  <div className="space-y-4">
                     {/* Step 1: Record */}
                     <div className="flex items-center gap-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 
                           ${uploadProgress.step === 'creating' ? 'border-primary text-primary animate-pulse' :
                             ['cover', 'pdf', 'done'].includes(uploadProgress.step) ? 'bg-success border-success text-success-foreground' : 
                             'border-muted text-muted-foreground'}`}>
                           {['cover', 'pdf', 'done'].includes(uploadProgress.step) ? <CheckCircle weight="fill" /> : 
                            uploadProgress.step === 'creating' ? <CircleNotch className="animate-spin" /> : <span>1</span>}
                        </div>
                        <div className="flex-1">
                           <p className="font-medium">Create Book Record</p>
                           <p className="text-xs text-muted-foreground">Validate and save details</p>
                        </div>
                     </div>

                     {/* Step 2: Cover */}
                     <div className="flex items-center gap-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 
                           ${uploadProgress.step === 'cover' ? 'border-primary text-primary animate-pulse' :
                             ['pdf', 'done'].includes(uploadProgress.step) ? 'bg-success border-success text-success-foreground' : 
                             'border-muted text-muted-foreground'}`}>
                           {['pdf', 'done'].includes(uploadProgress.step) ? <CheckCircle weight="fill" /> : 
                            uploadProgress.step === 'cover' ? <CircleNotch className="animate-spin" /> : <span>2</span>}
                        </div>
                        <div className="flex-1">
                           <p className="font-medium">Upload Cover Image</p>
                           <p className="text-xs text-muted-foreground">{selectedFile ? 'Uploading...' : 'Skipped (None selected)'}</p>
                        </div>
                     </div>

                     {/* Step 3: PDF */}
                     <div className="flex items-center gap-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 
                           ${uploadProgress.step === 'pdf' ? 'border-primary text-primary animate-pulse' :
                             uploadProgress.step === 'done' ? 'bg-success border-success text-success-foreground' : 
                             'border-muted text-muted-foreground'}`}>
                           {uploadProgress.step === 'done' ? <CheckCircle weight="fill" /> : 
                            uploadProgress.step === 'pdf' ? <CircleNotch className="animate-spin" /> : <span>3</span>}
                        </div>
                        <div className="flex-1">
                           <p className="font-medium">Upload PDF File</p>
                           <p className="text-xs text-muted-foreground">{selectedPdfFile ? 'Uploading...' : 'Skipped (None selected)'}</p>
                        </div>
                     </div>
                  </div>
                  
                  {uploadProgress.error && (
                      <button 
                        onClick={() => setUploadProgress({ step: 'idle', progress: 0 })}
                        className="w-full py-3 bg-destructive/10 text-destructive rounded-xl font-bold hover:bg-destructive/20 transition-colors"
                      >
                        Try Again
                      </button>
                  )}
               </div>
            </div>
          )}
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">1</span>
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-10">
              {/* Cover Image */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Book Cover Image</label>
                <div className="flex items-center gap-4">
                  <div 
                    onClick={() => document.getElementById('thumbnail-upload')?.click()}
                    className="w-24 h-32 bg-accent rounded-xl flex items-center justify-center border-2 border-dashed border-border overflow-hidden cursor-pointer hover:bg-accent/80 transition-colors group relative"
                  >
                    {previewUrl || formData.coverImage ? (
                      <>
                        <img 
                          src={previewUrl || formData.coverImage} 
                          alt="Cover" 
                          className="w-full h-full object-cover" 
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Image className="w-6 h-6 text-white" weight="bold" />
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload className="w-8 h-8 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Click to upload</span>
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    id="thumbnail-upload"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                  <div className="flex-1">
                    <div className="p-4 bg-background/50 border border-border rounded-xl">
                      <p className="text-sm font-medium mb-1">
                        {selectedFile ? selectedFile.name : 'No file selected'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Click on the cover preview to upload an image from your device
                      </p>
                      {selectedFile && (
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-xs px-2 py-1 bg-success/20 text-success-foreground rounded">
                            ✓ Ready to upload
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedFile(null);
                              setPreviewUrl("");
                            }}
                            className="text-xs text-muted-foreground hover:text-foreground"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* PDF Upload */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Book PDF File</label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="p-4 bg-background/50 border border-border rounded-xl flex items-center justify-between">
                       <div className="flex items-center gap-3">
                         <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                           <FilePdf size={24} weight="duotone" />
                         </div>
                         <div>
                           <p className="text-sm font-medium">
                             {selectedPdfFile ? selectedPdfFile.name : (formData.pdfFilePath ? 'Current PDF file' : 'No PDF selected')}
                           </p>
                           <p className="text-xs text-muted-foreground">
                             {selectedPdfFile ? `${(selectedPdfFile.size / 1024 / 1024).toFixed(2)} MB` : 'Upload a PDF file for digital access'}
                           </p>
                         </div>
                       </div>
                       <div className="flex items-center gap-2">
                         <input
                            type="file"
                            id="pdf-upload"
                            accept=".pdf"
                            className="hidden"
                            onChange={handlePdfSelect}
                          />
                          <button
                            type="button"
                            onClick={() => document.getElementById('pdf-upload')?.click()}
                            className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg text-sm font-medium hover:bg-primary/20 transition-colors"
                          >
                            {selectedPdfFile || formData.pdfFilePath ? 'Change' : 'Upload PDF'}
                          </button>
                          {selectedPdfFile && (
                            <button
                              type="button"
                              onClick={() => setSelectedPdfFile(null)}
                              className="p-1.5 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-lg transition-colors"
                            >
                              <X size={16} />
                            </button>
                          )}
                       </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Book Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter book title"
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Author Name *</label>
                <input
                  type="text"
                  name="author"
                  value={formData.author}
                  onChange={handleInputChange}
                  placeholder="Enter author name"
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">ISBN Number *</label>
                <input
                  type="text"
                  name="isbn"
                  value={formData.isbn}
                  onChange={handleInputChange}
                  placeholder="978-X-XXX-XXXXX-X"
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Language</label>
                <select
                  name="language"
                  value={formData.language}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="English">English</option>
                  <option value="Arabic">Arabic</option>
                  <option value="French">French</option>
                  <option value="Spanish">Spanish</option>
                  <option value="German">German</option>
                  <option value="Chinese">Chinese</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Publication Year</label>
                <input
                  type="number"
                  name="publicationYear"
                  value={formData.publicationYear}
                  onChange={handleInputChange}
                  min="1800"
                  max={new Date().getFullYear()}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>
          </div>

          {/* Classification */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">2</span>
              Classification
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-10">
              <div>
                <label className="block text-sm font-medium mb-2">Section *</label>
                <select
                  name="sectionId"
                  value={formData.sectionId}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                >
                  <option value="">Select a section</option>
                  {sectionsData.map(section => (
                    <option key={section.id} value={section.id}>{section.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Category *</label>
                <select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                  disabled={!formData.sectionId}
                >
                  <option value="">Select a category</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Library Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">3</span>
              Library Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-10">
              <div>
                <label className="block text-sm font-medium mb-2">Library Branch</label>
                <select
                  name="libraryBranch"
                  value={formData.libraryBranch}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="">Select branch</option>
                  <option value="Main Library">Main Library</option>
                  <option value="Tech Branch">Tech Branch</option>
                  <option value="Downtown Branch">Downtown Branch</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Shelf Number</label>
                <input
                  type="text"
                  name="shelfNumber"
                  value={formData.shelfNumber}
                  onChange={handleInputChange}
                  placeholder="e.g., A-12"
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Copy ID</label>
                <input
                  type="text"
                  name="copyId"
                  value={formData.copyId}
                  onChange={handleInputChange}
                  placeholder="e.g., CC-001"
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>
          </div>

          {/* Book Status */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">4</span>
              Book Status
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pl-10">
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="available">Available</option>
                  <option value="borrowed">Borrowed</option>
                  <option value="reserved">Reserved</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Format</label>
                <select
                  name="format"
                  value={formData.format}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="physical">Physical</option>
                  <option value="digital">Digital (PDF)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Total Copies</label>
                <input
                  type="number"
                  name="totalCopies"
                  value={formData.totalCopies}
                  onChange={handleInputChange}
                  min="1"
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Available Copies</label>
                <input
                  type="number"
                  name="availableCopies"
                  value={formData.availableCopies}
                  onChange={handleInputChange}
                  min="0"
                  max={formData.totalCopies}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>
          </div>

          {/* Pricing & Currency */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">5</span>
              Pricing & Currency
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-10">
              <div>
                <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium">Price</label>
                    <div className="flex items-center gap-2">
                        <input 
                            type="checkbox" 
                            id="isFree" 
                            checked={formData.price === 0} 
                            onChange={(e) => {
                                setFormData(prev => ({
                                    ...prev,
                                    price: e.target.checked ? 0 : 9.99 // Default back to something if unchecked
                                }));
                            }}
                            className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <label htmlFor="isFree" className="text-sm text-muted-foreground cursor-pointer select-none">Free Book</label>
                    </div>
                </div>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className={`w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 ${formData.price === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={formData.price === 0}
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Currency</label>
                <select
                  name="currency"
                  value={formData.currency || 'USD'}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="JPY">JPY (¥)</option>
                  <option value="CAD">CAD ($)</option>
                  <option value="AUD">AUD ($)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">6</span>
              Additional Information
            </h3>
            <div className="space-y-4 pl-10">
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter a short description of the book..."
                  rows={3}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Keywords / Tags</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
                    placeholder="Add keyword and press Enter"
                    className="flex-1 px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  <button 
                    type="button"
                    onClick={addKeyword}
                    className="px-4 py-3 bg-accent text-accent-foreground rounded-xl hover:bg-accent/80 transition-colors"
                  >
                    <Plus weight="bold" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.keywords.map((keyword, index) => (
                    <span 
                      key={index} 
                      className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                    >
                      <Tag weight="duotone" size={14} />
                      {keyword}
                      <button 
                        type="button"
                        onClick={() => removeKeyword(keyword)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-border flex flex-col sm:flex-row gap-3 justify-end">
          <button 
            type="button"
            onClick={() => { resetForm(); onClose(); }}
            disabled={isUploading}
            className="px-6 py-3 bg-background border border-border rounded-xl font-semibold hover:bg-accent transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button 
            type="button"
            onClick={() => handleSubmit(true)}
            disabled={isUploading}
            className="px-6 py-3 bg-accent text-accent-foreground rounded-xl font-semibold hover:bg-accent/80 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {uploadProgress.step === 'creating' ? (
              <>
                <CircleNotch className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Plus weight="bold" />
                Save & Add Another
              </>
            )}
          </button>
          <button 
            type="button"
            onClick={() => handleSubmit(false)}
            disabled={isUploading}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {uploadProgress.step === 'creating' ? (
              <>
                <CircleNotch className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <FloppyDisk weight="bold" />
                Save Book
              </>
            )}
          </button>
        </div>
      </GlassPanel>
    </div>
  );
};

export default AddBookModal;
