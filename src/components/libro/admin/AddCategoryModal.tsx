import { useState } from "react";
import { X, Plus, Books } from "@phosphor-icons/react";
import GlassPanel from "@/components/libro/GlassPanel";
import { Section } from "@/types/bookManagement";

interface AddCategoryModalProps {
  isOpen: boolean;
  section: Section | null;
  onClose: () => void;
  onSave: (data: { name: string; description: string; sectionId: string }) => void;
}

const AddCategoryModal = ({ isOpen, section, onClose, onSave }: AddCategoryModalProps) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleSave = () => {
    if (!name.trim()) {
      alert("Please enter a category name");
      return;
    }

    if (!section) {
      alert("No section selected");
      return;
    }

    onSave({ name, description, sectionId: section.id });
    handleClose();
  };

  const handleClose = () => {
    setName("");
    setDescription("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <GlassPanel className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Add New Category</h2>
            {section && (
              <p className="text-sm text-muted-foreground">to {section.name}</p>
            )}
          </div>
          <button 
            onClick={handleClose}
            className="p-2 hover:bg-foreground/5 rounded-xl transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Live Preview */}
          <div>
            <h3 className="text-sm font-bold text-muted-foreground uppercase mb-3">Preview</h3>
            <GlassPanel className="p-6 hover:scale-[1.02] transition-all duration-300">
              <div className="flex flex-col h-full">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-accent rounded-xl">
                    <Books className="w-6 h-6 text-accent-foreground" weight="duotone" />
                  </div>
                  <span className="text-xs font-semibold px-2 py-1 bg-primary/10 text-primary rounded-full">
                    0 Books
                  </span>
                </div>
                <h3 className="text-lg font-bold mb-1">{name || "Category Name"}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {description || "Category description will appear here..."}
                </p>
                <div className="flex gap-2 mb-4">
                  <span className="text-xs px-2 py-1 bg-success/50 text-success-foreground rounded-full">
                    0 Available
                  </span>
                  <span className="text-xs px-2 py-1 bg-failed/50 text-failed-foreground rounded-full">
                    0 Borrowed
                  </span>
                  <span className="text-xs px-2 py-1 bg-pending/50 text-pending-foreground rounded-full">
                    0 Reserved
                  </span>
                </div>
              </div>
            </GlassPanel>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Category Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Software Engineering"
                className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of this category..."
                rows={3}
                className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
              />
            </div>

            {section && (
              <div>
                <label className="block text-sm font-medium mb-2">Section</label>
                <div className="px-4 py-3 bg-background/50 border border-border rounded-xl text-muted-foreground">
                  {section.name}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border flex justify-end gap-3">
          <button
            onClick={handleClose}
            className="px-6 py-3 bg-background border border-border rounded-xl font-semibold hover:bg-accent transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-all flex items-center gap-2"
          >
            <Plus weight="bold" />
            Add Category
          </button>
        </div>
      </GlassPanel>
    </div>
  );
};

export default AddCategoryModal;
