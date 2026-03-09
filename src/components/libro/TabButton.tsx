import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface TabButtonProps {
  children: ReactNode;
  isActive: boolean;
  onClick: () => void;
}

const TabButton = ({ children, isActive, onClick }: TabButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-6 py-2 rounded-lg text-xs font-bold transition-all",
        isActive
          ? "bg-white dark:bg-white/10 shadow-sm"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
};

export default TabButton;
