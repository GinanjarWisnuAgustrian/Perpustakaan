import { cn } from "@/lib/utils";

export type AvailabilityStatus = "available" | "borrowed" | "reserved";

interface AvailabilityBadgeProps {
  status: AvailabilityStatus;
  className?: string;
}

const AvailabilityBadge = ({ status, className }: AvailabilityBadgeProps) => {
  const variants = {
    available: {
      bg: "bg-emerald-500/20",
      text: "text-emerald-400",
      label: "Available",
      dot: "bg-emerald-400",
    },
    borrowed: {
      bg: "bg-red-500/20",
      text: "text-red-400",
      label: "Borrowed",
      dot: "bg-red-400",
    },
    reserved: {
      bg: "bg-amber-500/20",
      text: "text-amber-400",
      label: "Reserved",
      dot: "bg-amber-400",
    },
  };

  const variant = variants[status];

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-1 rounded-full backdrop-blur-md font-bold text-[10px] uppercase",
        variant.bg,
        variant.text,
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full", variant.dot)} />
      {variant.label}
    </div>
  );
};

export default AvailabilityBadge;
