import { useState } from "react";
import { X, Plus, BookOpen } from "@phosphor-icons/react";
import GlassPanel from "@/components/libro/GlassPanel";

interface AddSectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; description: string; icon: string }) => void;
}

const iconOptions = [
  { name: "BookOpen", label: "Book Open" },
  { name: "GraduationCap", label: "Academic" },
  { name: "Desktop", label: "Technology" },
  { name: "Newspaper", label: "News" },
  { name: "Globe", label: "World" },
  { name: "Baby", label: "Children" },
];

const AddSectionModal = ({ isOpen, onClose, onSave }: AddSectionModalProps) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("BookOpen");

  const handleSave = () => {
    if (!name.trim()) {
      alert("Please enter a section name");
      return;
    }

    onSave({ name, description, icon: selectedIcon });
    handleClose();
  };

  const handleClose = () => {
    setName("");
    setDescription("");
    setSelectedIcon("BookOpen");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <GlassPanel className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-2xl font-bold">Add New Section</h2>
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
                  <div className="p-3 bg-primary/10 rounded-xl">
                    <BookOpen className="w-8 h-8 text-primary" weight="duotone" />
                  </div>
                  <span className="text-xs font-semibold px-2 py-1 bg-primary/10 text-primary rounded-full">
                    0 Books
                  </span>
                </div>
                <h3 className="text-lg font-bold mb-1">{name || "Section Name"}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {description || "Section description will appear here..."}
                </p>
              </div>
            </GlassPanel>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Section Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Science Fiction"
                className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of this section..."
                rows={3}
                className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Icon</label>
              <div className="grid grid-cols-3 gap-3">
                {iconOptions.map((icon) => (
                  <button
                    key={icon.name}
                    type="button"
                    onClick={() => setSelectedIcon(icon.name)}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      selectedIcon === icon.name
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="text-center">
                      <BookOpen className="w-6 h-6 mx-auto mb-1" weight="duotone" />
                      <span className="text-xs">{icon.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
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
            Add Section
          </button>
        </div>
      </GlassPanel>
    </div>
  );
};

export default AddSectionModal;
