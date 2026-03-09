import { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { useLocation } from "react-router-dom";
import AnimatedBlobs from "@/components/libro/AnimatedBlobs";
import LandingPage from "@/components/libro/LandingPage";
import Header from "@/components/libro/Header";
import Dashboard from "@/components/libro/views/Dashboard";
import History from "@/components/libro/views/History";
import Catalog from "@/components/libro/views/Catalog";
import Marketplace from "@/components/libro/views/Marketplace";
import Profile from "@/components/libro/views/Profile";
import AdminDashboard from "@/components/libro/views/AdminDashboard";
import AdminRequests from "@/components/libro/views/AdminRequests";
import AdminBooks from "@/components/libro/views/AdminBooks";
import AdminUsers from "@/components/libro/views/AdminUsers";
import AdminPayments from "@/components/libro/views/AdminPayments";

const Index = () => {
  const { isAuthenticated, setIsAuthenticated, role } = useApp();
  const location = useLocation();
  
  const getInitialView = () => {
    if (location.pathname === '/history') return 'history';
    return role === "admin" ? "admin-dashboard" : "dashboard";
  };

  const [currentView, setCurrentView] = useState(getInitialView());

  // Sync view with URL if it changes (e.g. from navigation)
  useEffect(() => {
    if (location.pathname === '/history') {
      setCurrentView('history');
    }
  }, [location.pathname]);

  const handleEnterApp = () => {
    setIsAuthenticated(true);
    setCurrentView(role === "admin" ? "admin-dashboard" : "dashboard");
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  const handleViewChange = (view: string) => {
    setCurrentView(view);
  };

  const renderView = () => {
    switch (currentView) {
      case "dashboard":
        return <Dashboard />;
      case "history":
        return <History />;
      case "catalog":
        return <Catalog onGoToMarketplace={() => setCurrentView("marketplace")} />;
      case "marketplace":
        return <Marketplace />;
      case "profile":
        return <Profile />;
      case "admin-dashboard":
        return <AdminDashboard />;
      case "admin-requests":
        return <AdminRequests />;
      case "admin-books":
        return <AdminBooks />;
      case "admin-users":
        return <AdminUsers />;
      case "admin-payments":
        return <AdminPayments />;
      default:
        return <Dashboard />;
    }
  };

  if (!isAuthenticated) {
    return (
      <>
        <AnimatedBlobs />
        <LandingPage onEnterApp={handleEnterApp} />
      </>
    );
  }

  return (
    <>
      <AnimatedBlobs />
      <div className="min-h-screen flex flex-col max-w-7xl mx-auto px-6">
        <Header
          currentView={currentView}
          onViewChange={handleViewChange}
          onLogout={handleLogout}
          onProfileClick={() => setCurrentView("profile")}
        />
        <main className="flex-1 pb-24 md:pb-8">{renderView()}</main>
      </div>
    </>
  );
};

export default Index;
