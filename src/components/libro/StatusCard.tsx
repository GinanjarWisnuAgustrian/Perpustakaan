import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface StatusCardProps {
  icon: ReactNode;
  value: number | string;
  label: string;
  variant: "success" | "pending" | "submitted" | "failed";
}

const StatusCard = ({ icon, value, label, variant }: StatusCardProps) => {
  const variantStyles = {
    success: "bg-success text-success-foreground",
    pending: "bg-pending text-pending-foreground",
    submitted: "bg-submitted text-submitted-foreground",
    failed: "bg-failed text-failed-foreground",
  };

  return (
    <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center">
      <div className={cn(
        "w-12 h-12 rounded-full flex items-center justify-center text-2xl mb-3",
        variantStyles[variant]
      )}>
        {icon}
      </div>
      <span className="text-3xl font-bold">{value}</span>
      <span className="text-xs font-bold uppercase text-muted-foreground mt-1">{label}</span>
    </div>
  );
};

export default StatusCard;
