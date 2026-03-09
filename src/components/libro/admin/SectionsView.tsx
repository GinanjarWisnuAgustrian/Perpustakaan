import { 
  GraduationCap, 
  BookOpen, 
  BookBookmark, 
  Desktop, 
  Newspaper, 
  Baby, 
  Globe,
  Books,
  FolderOpen,
  Plus
} from "@phosphor-icons/react";
import { useState } from "react";
import GlassPanel from "@/components/libro/GlassPanel";
import { Section } from "@/types/bookManagement";
import { sectionsData, getCategoriesBySection } from "@/data/libraryData";
import AddSectionModal from "./AddSectionModal";

interface SectionsViewProps {
  onSelectSection: (section: Section) => void;
}

const iconMap: Record<string, React.ElementType> = {
  GraduationCap,
  BookOpen,
  BookBookmark,
  Desktop,
  Newspaper,
  Baby,
  Globe,
};

const SectionsView = ({ onSelectSection }: SectionsViewProps) => {
  const [modalOpen, setModalOpen] = useState(false);
  
  const sections = sectionsData.map(section => ({
    ...section,
    categories: getCategoriesBySection(section.id)
  }));

  const handleSaveSection = (data: { name: string; description: string; icon: string }) => {
    console.log('New section:', data);
    // TODO: Call API to create section
    alert(`Section "${data.name}" will be created!\nThis requires backend implementation.`);
  };

  return (
    <section className="space-y-6 animate-fadeIn">
      {/* Header */}
      <GlassPanel className="p-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-xl">
            <Books className="w-8 h-8 text-primary" weight="duotone" />
          </div>
          <div>
            <h2 className="text-3xl font-bold">Book Sections</h2>
            <p className="text-muted-foreground">Manage library sections and categories</p>
          </div>
        </div>
        <button 
          onClick={() => setModalOpen(true)}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl shadow-lg font-bold hover:opacity-90 flex items-center gap-2 transition-all"
        >
          <Plus weight="bold" />
          Add Section
        </button>
      </GlassPanel>

      {/* Sections Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {sections.map((section) => {
          const IconComponent = iconMap[section.icon] || BookOpen;
          const categoryCount = section.categories.length;
          
          return (
            <GlassPanel 
              key={section.id} 
              className="p-6 hover:scale-[1.02] transition-all duration-300 cursor-pointer group"
              onClick={() => onSelectSection(section)}
            >
              <div className="flex flex-col h-full">
                {/* Icon and Title */}
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-primary/10 rounded-xl group-hover:bg-primary/20 transition-colors">
                    <IconComponent className="w-8 h-8 text-primary" weight="duotone" />
                  </div>
                  <span className="text-xs font-semibold px-2 py-1 bg-primary/10 text-primary rounded-full">
                    {section.totalBooks} Books
                  </span>
                </div>

                {/* Section Info */}
                <h3 className="text-lg font-bold mb-1">{section.name}</h3>
                <p className="text-sm text-muted-foreground mb-4 flex-grow">
                  {section.description}
                </p>

                {/* Stats */}
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FolderOpen weight="duotone" className="w-4 h-4" />
                    <span>{categoryCount} Categories</span>
                  </div>
                  <button 
                    className="text-primary hover:underline text-sm font-bold flex items-center gap-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSection(section);
                    }}
                  >
                    View →
                  </button>
                </div>
              </div>
            </GlassPanel>
          );
        })}
      </div>

      {/* Summary Stats */}
      <GlassPanel className="p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-primary/5 rounded-xl">
            <p className="text-3xl font-bold text-primary">
              {sections.reduce((acc, s) => acc + s.totalBooks, 0)}
            </p>
            <p className="text-sm text-muted-foreground">Total Books</p>
          </div>
          <div className="text-center p-4 bg-success/50 rounded-xl">
            <p className="text-3xl font-bold text-success-foreground">{sections.length}</p>
            <p className="text-sm text-muted-foreground">Sections</p>
          </div>
          <div className="text-center p-4 bg-pending/50 rounded-xl">
            <p className="text-3xl font-bold text-pending-foreground">
              {sections.reduce((acc, s) => acc + s.categories.length, 0)}
            </p>
            <p className="text-sm text-muted-foreground">Categories</p>
          </div>
          <div className="text-center p-4 bg-submitted/50 rounded-xl">
            <p className="text-3xl font-bold text-submitted-foreground">3</p>
            <p className="text-sm text-muted-foreground">Branches</p>
          </div>
        </div>
      </GlassPanel>

      {/* Add Section Modal */}
      <AddSectionModal 
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveSection}
      />
    </section>
  );
};

export default SectionsView;
