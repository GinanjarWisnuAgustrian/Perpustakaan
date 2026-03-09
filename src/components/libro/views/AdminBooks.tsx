import { useState } from "react";
import { toast } from "sonner";
import { Section, Category, Book, BookFormData } from "@/types/bookManagement";
import { getSectionById, getCategoryById } from "@/data/libraryData";
import SectionsView from "@/components/libro/admin/SectionsView";
import CategoriesView from "@/components/libro/admin/CategoriesView";
import BooksListView from "@/components/libro/admin/BooksListView";
import AddBookModal from "@/components/libro/admin/AddBookModal";
import BookDetailsModal from "@/components/libro/admin/BookDetailsModal";

type ViewLevel = 'sections' | 'categories' | 'books';

const AdminBooks = () => {
  const [currentView, setCurrentView] = useState<ViewLevel>('sections');
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [preselectedCategoryId, setPreselectedCategoryId] = useState<string | undefined>();

  const handleSelectSection = (section: Section) => {
    setSelectedSection(section);
    setCurrentView('categories');
  };

  const handleSelectCategory = (category: Category) => {
    setSelectedCategory(category);
    setCurrentView('books');
  };

  const handleBackToSections = () => {
    setCurrentView('sections');
    setSelectedSection(null);
  };

  const handleBackToCategories = () => {
    setCurrentView('categories');
    setSelectedCategory(null);
  };

  const handleAddBook = (categoryId?: string) => {
    setPreselectedCategoryId(categoryId);
    setIsAddModalOpen(true);
  };

  const handleViewBook = (book: Book) => {
    setSelectedBook(book);
    setIsDetailsModalOpen(true);
  };

  const handleEditBook = (book: Book) => {
    setSelectedBook(book);
    setIsAddModalOpen(true);
  };

  const handleDeleteBook = async (book: Book) => {
    if (!confirm(`Are you sure you want to delete "${book.title}"?`)) return;

    try {
      const response = await fetch(`/api/admin/books/${book.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to delete book');
      }

      toast.success(`Book "${book.title}" deleted successfully`);
      setRefreshKey(prev => prev + 1); // Trigger refresh
    } catch (error: any) {
      console.error('Delete book error:', error);
      toast.error(error.message || 'Failed to delete book');
    }
  };

  // Add refresh trigger state
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSaveBook = (data: BookFormData, addAnother: boolean) => {
    toast.success(`Book "${data.title}" saved successfully`);
    setRefreshKey(prev => prev + 1); // Trigger refresh

    if (!addAnother) {
      setIsAddModalOpen(false);
      
      // Navigate to the section/category of the new book
      if (data.sectionId && data.categoryId) {
        const section = getSectionById(data.sectionId);
        const category = getCategoryById(data.categoryId);
        
        if (section && category) {
          setSelectedSection(section);
          setSelectedCategory(category);
          setCurrentView('books');
        }
      }
    } else {
        // If adding another, remain in modal but maybe refresh background list if visible?
        // For now, doing nothing is fine, user continues adding.
    }
  };

  return (
    <>
      {currentView === 'sections' && (
        <SectionsView onSelectSection={handleSelectSection} />
      )}

      {currentView === 'categories' && selectedSection && (
        <CategoriesView
          section={selectedSection}
          onBack={handleBackToSections}
          onSelectCategory={handleSelectCategory}
          onAddBook={handleAddBook}
        />
      )}

      {currentView === 'books' && selectedCategory && (
        <BooksListView
          category={selectedCategory}
          onBack={handleBackToCategories}
          onAddBook={() => handleAddBook(selectedCategory.id)}
          onViewBook={handleViewBook}
          onEditBook={handleEditBook}
          onDeleteBook={handleDeleteBook}
          refreshTrigger={refreshKey}
        />
      )}

      <AddBookModal
        isOpen={isAddModalOpen}
        onClose={() => { setIsAddModalOpen(false); setSelectedBook(null); }}
        onSave={handleSaveBook}
        preselectedCategoryId={preselectedCategoryId}
        editingBook={selectedBook ? {
          ...selectedBook,
        } : undefined}
      />

      {selectedBook && (
        <BookDetailsModal
          isOpen={isDetailsModalOpen}
          onClose={() => { setIsDetailsModalOpen(false); setSelectedBook(null); }}
          book={selectedBook}
        />
      )}
    </>
  );
};

export default AdminBooks;
