import { Heart } from "@phosphor-icons/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import AvailabilityBadge, { type AvailabilityStatus } from "@/components/libro/AvailabilityBadge";

interface BookCardProps {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  genre: string;
  rating: string;
  availability: "In Stock" | "Out of Stock";
  availabilityStatus?: AvailabilityStatus;
  isFavorite?: boolean;
  price?: number;
  currency?: string;
  type?: "digital" | "physical";
  onRead?: () => void;
  onOpenDetails: () => void;
}

const BookCard = ({
  title,
  author,
  coverImage,
  genre,
  rating,
  availability,
  availabilityStatus = "available",
  isFavorite: initialFavorite = false,
  price,
  currency,
  type,
  onRead,
  onOpenDetails,
}: BookCardProps) => {
  const [isFavorite, setIsFavorite] = useState(initialFavorite);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };

  return (
    <div
      className="book-card group relative aspect-[2/3] rounded-2xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-all hover:-translate-y-2"
      onClick={onOpenDetails}
    >
      <img
        src={coverImage}
        className="w-full h-full object-cover"
        alt={`${title} Cover`}
      />
      
      {/* Availability Badge */}
      <div className="absolute top-2 left-2 z-10">
        <AvailabilityBadge status={availabilityStatus} />
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4 translate-y-full group-hover:translate-y-0 duration-300">
        <h4 className="text-white font-bold text-sm">{title}</h4>
        <p className="text-gray-300 text-xs mb-2">{author}</p>
        <div className="space-y-1 text-[10px] text-white/90">
          <div className="flex justify-between">
            <span>Genre:</span>
            <span>{genre}</span>
          </div>
          <div className="flex justify-between">
            <span>Rating:</span>
            <span className="text-amber-400">{rating}</span>
          </div>
          <div className="flex justify-between">
            <span>Status:</span>
            <span className={cn(
              "font-bold",
              availability === "In Stock" ? "text-emerald-400" : "text-red-400"
            )}>
              {availability}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span>Price:</span>
            <span className="text-white font-medium">
              {price ? `${price} ${currency || 'USD'}` : 'Free'}
            </span>
          </div>
          
          {/* Read Button for Free Digital Books */}
          {type === 'digital' && (!price || price === 0) && onRead && (
            <button
               onClick={(e) => {
                 e.stopPropagation();
                 onRead();
               }}
               className="w-full mt-2 py-1.5 bg-primary/20 hover:bg-primary text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1 backdrop-blur-sm"
            >
              <span>Read Now</span>
            </button>
          )}
        </div>
      </div>
      <button
        className={cn(
          "absolute top-2 right-2 p-1.5 rounded-full bg-white/20 backdrop-blur-md hover:bg-white/40 transition-all z-20",
          isFavorite ? "text-red-500" : "text-white"
        )}
        onClick={handleFavoriteClick}
      >
        <Heart 
          size={18} 
          weight={isFavorite ? "fill" : "bold"} 
        />
      </button>
    </div>
  );
};

export default BookCard;
