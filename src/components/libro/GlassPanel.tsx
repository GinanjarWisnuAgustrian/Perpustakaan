import { cn } from "@/lib/utils";
import { ReactNode, HTMLAttributes } from "react";

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

const GlassPanel = ({ children, className, ...props }: GlassPanelProps) => {
  return (
    <div className={cn("glass-panel rounded-3xl", className)} {...props}>
      {children}
    </div>
  );
};

export default GlassPanel;
