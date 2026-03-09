import { createContext, useContext, useState, ReactNode } from "react";

type UserRole = "user" | "admin";

export interface BookInBag {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  isbn?: string;
  duration: number; // in days
}

export interface UserNotification {
  id: string;
  type: "success" | "warning" | "info" | "error";
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

export interface BookRequest {
  id: string;
  bookTitle: string;
  bookAuthor: string;
  status: "pending" | "approved" | "rejected";
  requestDate: Date;
  responseDate?: Date;
}

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (auth: boolean) => void;
  userName: string;
  setUserName: (name: string) => void;
  userEmail: string;
  setUserEmail: (email: string) => void;
  userId: string | null;
  setUserId: (id: string) => void;
  isDark: boolean;
  toggleTheme: () => void;
  // Borrowing bag
  borrowingBag: BookInBag[];
  addToBag: (book: BookInBag) => void;
  removeFromBag: (bookId: string) => void;
  clearBag: () => void;
  updateBookDuration: (bookId: string, duration: number) => void;
  // Notifications
  notifications: UserNotification[];
  markNotificationAsRead: (notificationId: string) => void;
  clearAllNotifications: () => void;
  // Requests
  requests: BookRequest[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [role, setRole] = useState<UserRole>("user");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("Alex Doe");
  const [userEmail, setUserEmail] = useState("alex.doe@example.com");
  const [userId, setUserId] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [borrowingBag, setBorrowingBag] = useState<BookInBag[]>([]);
  
  // Mock notifications
  const [notifications, setNotifications] = useState<UserNotification[]>([
    {
      id: "1",
      type: "success",
      title: "Request Approved",
      message: "Your request for 'Dune' has been approved!",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      read: false,
    },
    {
      id: "2",
      type: "warning",
      title: "Due Soon",
      message: "Please return 'Clean Code' by tomorrow",
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
      read: false,
    },
  ]);

  // Mock requests
  const [requests] = useState<BookRequest[]>([
    {
      id: "1",
      bookTitle: "Dune",
      bookAuthor: "Frank Herbert",
      status: "approved",
      requestDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      responseDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      id: "2",
      bookTitle: "The Pragmatic Programmer",
      bookAuthor: "Andrew Hunt",
      status: "pending",
      requestDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
    {
      id: "3",
      bookTitle: "Design Patterns",
      bookAuthor: "Gang of Four",
      status: "rejected",
      requestDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      responseDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    },
  ]);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle("dark");
  };

  const addToBag = (book: BookInBag) => {
    setBorrowingBag((prev) => {
      const exists = prev.find((b) => b.id === book.id);
      if (exists) return prev;
      return [...prev, book];
    });
  };

  const removeFromBag = (bookId: string) => {
    setBorrowingBag((prev) => prev.filter((b) => b.id !== bookId));
  };

  const clearBag = () => {
    setBorrowingBag([]);
  };

  const updateBookDuration = (bookId: string, duration: number) => {
    setBorrowingBag((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, duration } : b))
    );
  };

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        isAuthenticated,
        setIsAuthenticated,
        userName,
        setUserName,
        userEmail,
        setUserEmail,
        userId,
        setUserId,
        isDark,
        toggleTheme,
        borrowingBag,
        addToBag,
        removeFromBag,
        clearBag,
        updateBookDuration,
        notifications,
        markNotificationAsRead,
        clearAllNotifications,
        requests,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
