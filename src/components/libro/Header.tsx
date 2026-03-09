import { 
  Books, 
  Sun, 
  Moon, 
  SignOut, 
  SquaresFour, 
  ClockCounterClockwise, 
  Sparkle, 
  Handbag, 
  ChartLineUp, 
  Tray, 
  Users,
  CurrencyDollar
} from "@phosphor-icons/react";
import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";

interface HeaderProps {
  currentView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  onProfileClick: () => void;
}

const Header = ({ currentView, onViewChange, onLogout, onProfileClick }: HeaderProps) => {
  const { role, userName, isDark, toggleTheme } = useApp();

  const userNavItems = [
    { id: "dashboard", label: "Dashboard", icon: <SquaresFour weight="bold" size={16} /> },
    { id: "history", label: "History", icon: <ClockCounterClockwise weight="bold" size={16} /> },
    { id: "catalog", label: "Catalog", icon: <Sparkle weight="bold" size={16} /> },
    { id: "marketplace", label: "Marketplace", icon: <Handbag weight="bold" size={16} /> },
  ];

  const adminNavItems = [
    { id: "admin-dashboard", label: "Admin", icon: <ChartLineUp weight="bold" size={16} /> },
    { id: "admin-requests", label: "Requests", icon: <Tray weight="bold" size={16} /> },
    { id: "admin-books", label: "Books", icon: <Books weight="bold" size={16} /> },
    { id: "admin-users", label: "Members", icon: <Users weight="bold" size={16} /> },
    { id: "admin-payments", label: "Payments", icon: <CurrencyDollar weight="bold" size={16} /> },
  ];

  const navItems = role === "admin" ? adminNavItems : userNavItems;
  const initials = userName.split(" ").map(n => n[0]).join("").toUpperCase();

  return (
    <header className="sticky top-4 z-40 mt-4 mb-8">
      <nav className="glass-panel px-6 py-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground shadow-lg">
              <Books weight="bold" size={20} />
            </div>
            <span className="font-bold text-xl tracking-tight">
              Libro{" "}
              <span className="text-xs opacity-50 uppercase tracking-wider ml-1 border border-current px-1 rounded">
                {role}
              </span>
            </span>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-2 bg-foreground/5 p-1.5 rounded-xl transition-all duration-300">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-semibold text-muted-foreground hover:text-foreground transition-all flex items-center gap-2",
                currentView === item.id && "bg-background text-primary shadow-sm"
              )}
            >
              {item.icon}
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-muted hover:bg-muted/80 transition-all focus:outline-none shadow-sm"
          >
            {isDark ? (
              <Sun weight="fill" size={20} className="text-amber-500" />
            ) : (
              <Moon weight="fill" size={20} className="text-primary" />
            )}
          </button>
          <button
            onClick={onLogout}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-failed/50 hover:bg-failed text-failed-foreground transition-all focus:outline-none shadow-sm"
          >
            <SignOut weight="bold" size={20} />
          </button>
          <div
            className="flex items-center gap-3 pl-4 border-l border-border cursor-pointer hover:opacity-80 transition-opacity"
            onClick={onProfileClick}
          >
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold">{userName}</p>
              <p className="text-[10px] text-muted-foreground uppercase">{role}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 ring-2 ring-background flex items-center justify-center text-white text-xs font-bold">
              {initials}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
