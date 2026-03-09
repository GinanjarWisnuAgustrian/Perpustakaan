import { MagnifyingGlass } from "@phosphor-icons/react";
import { useState, useEffect } from "react";

interface SearchBarProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  debounceMs?: number;
}

const SearchBar = ({ 
  placeholder = "Search books...", 
  onSearch,
  debounceMs = 300 
}: SearchBarProps) => {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [query, debounceMs, onSearch]);

  return (
    <div className="relative w-full">
      <MagnifyingGlass 
        className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" 
        size={20} 
        weight="bold"
      />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-12 pr-4 py-3 rounded-xl bg-foreground/5 border border-transparent focus:outline-none focus:ring-2 focus:ring-primary transition-all"
      />
    </div>
  );
};

export default SearchBar;
