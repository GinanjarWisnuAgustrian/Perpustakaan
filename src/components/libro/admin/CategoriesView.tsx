import { ArrowLeft, Plus, Books, FolderOpen } from "@phosphor-icons/react";
import { useState } from "react";
import GlassPanel from "@/components/libro/GlassPanel";
import { Section, Category } from "@/types/bookManagement";
import { getCategoriesBySection, getBooksByCategory } from "@/data/libraryData";
import AddCategoryModal from "./AddCategoryModal";

interface CategoriesViewProps {
  section: Section;
  onBack: () => void;
  onSelectCategory: (category: Category) => void;
  onAddBook: (categoryId?: string) => void;
}

const CategoriesView = ({ section, onBack, onSelectCategory, onAddBook }: CategoriesViewProps) => {
  const [modalOpen, setModalOpen] = useState(false);
  const categories = getCategoriesBySection(section.id);

  const handleSaveCategory = (data: { name: string; description: string; sectionId: string }) => {
    console.log('New category:', data);
    // TODO: Call API to create category
    alert(`Category "${data.name}" will be created in ${section.name}!\nThis requires backend implementation.`);
  };

  return (
    <section className="space-y-6 animate-fadeIn">
      {/* Header */}
      <GlassPanel className="p-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-foreground/5 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="p-3 bg-primary/10 rounded-xl">
              <FolderOpen className="w-8 h-8 text-primary" weight="duotone" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Section</p>
              <h2 className="text-3xl font-bold">{section.name}</h2>
              <p className="text-muted-foreground">{section.description}</p>
            </div>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <button 
              onClick={() => setModalOpen(true)}
              className="flex-1 md:flex-none px-6 py-3 bg-primary text-primary-foreground rounded-xl shadow-lg font-bold hover:opacity-90 flex items-center justify-center gap-2 transition-all"
            >
              <Plus weight="bold" />
              Add Category
            </button>
          </div>
        </div>
      </GlassPanel>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => {
          const books = getBooksByCategory(category.id);
          const availableBooks = books.filter(b => b.status === 'available').length;
          const borrowedBooks = books.filter(b => b.status === 'borrowed').length;
          const reservedBooks = books.filter(b => b.status === 'reserved').length;

          return (
            <GlassPanel 
              key={category.id} 
              className="p-6 hover:scale-[1.02] transition-all duration-300 cursor-pointer group"
              onClick={() => onSelectCategory(category)}
            >
              <div className="flex flex-col h-full">
                {/* Category Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-accent rounded-xl group-hover:bg-primary/20 transition-colors">
                    <Books className="w-6 h-6 text-accent-foreground" weight="duotone" />
                  </div>
                  <span className="text-xs font-semibold px-2 py-1 bg-primary/10 text-primary rounded-full">
                    {category.totalBooks} Books
                  </span>
                </div>

                {/* Category Info */}
                <h3 className="text-lg font-bold mb-1">{category.name}</h3>
                <p className="text-sm text-muted-foreground mb-4 flex-grow">
                  {category.description}
                </p>

                {/* Status Indicators */}
                <div className="flex gap-2 mb-4">
                  <span className="text-xs px-2 py-1 bg-success/50 text-success-foreground rounded-full">
                    {availableBooks} Available
                  </span>
                  <span className="text-xs px-2 py-1 bg-failed/50 text-failed-foreground rounded-full">
                    {borrowedBooks} Borrowed
                  </span>
                  <span className="text-xs px-2 py-1 bg-pending/50 text-pending-foreground rounded-full">
                    {reservedBooks} Reserved
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <button 
                    className="text-primary hover:underline text-sm font-bold"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCategory(category);
                    }}
                  >
                    View Books →
                  </button>
                  <button 
                    className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg text-sm font-semibold hover:bg-primary/20 transition-colors flex items-center gap-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddBook(category.id);
                    }}
                  >
                    <Plus weight="bold" size={14} />
                    Add Book
                  </button>
                </div>
              </div>
            </GlassPanel>
          );
        })}
      </div>

      {/* Empty State */}
      {categories.length === 0 && (
        <GlassPanel className="p-12 text-center">
          <FolderOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
          <h3 className="text-xl font-bold mb-2">No Categories Yet</h3>
          <p className="text-muted-foreground mb-6">
            Start by adding categories to this section
          </p>
          <button className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-all">
            Add First Category
          </button>
        </GlassPanel>
      )}

      {/* Add Category Modal */}
      <AddCategoryModal 
        isOpen={modalOpen}
        section={section}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveCategory}
      />
    </section>
  );
};

export default CategoriesView;
