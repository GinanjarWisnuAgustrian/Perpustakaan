import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface FilterButtonProps {
  children: ReactNode;
  isActive: boolean;
  onClick: () => void;
}

const FilterButton = ({ children, isActive, onClick }: FilterButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-4 py-2 rounded-full border border-border hover:bg-submitted hover:text-submitted-foreground transition-colors text-xs font-bold",
        isActive && "bg-submitted text-submitted-foreground"
      )}
    >
      {children}
    </button>
  );
};

export default FilterButton;
