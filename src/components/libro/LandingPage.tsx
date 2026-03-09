import { useState } from "react";
import { Books, User, ShieldCheck, Envelope, LockKey, LockKeyOpen, ArrowRight, UserPlus } from "@phosphor-icons/react";
import { useApp } from "@/context/AppContext";

interface LandingPageProps {
  onEnterApp: () => void;
}

const LandingPage = ({ onEnterApp }: LandingPageProps) => {
  const { role, setRole, setUserName, setUserId, setIsAuthenticated } = useApp();
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = authMode === "signup" ? "/api/signup" : "/api/signin";
      const payload = authMode === "signup" 
        ? { name: fullName, email, password, role } 
        : { email, password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await response.text();
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch (e) {
        console.error("Failed to parse response:", e);
        data = {};
      }

      if (!response.ok) {
        throw new Error(data.message || `Request failed (${response.status})`);
      }

      if (!data.user) {
        throw new Error("Received invalid response from server (missing user data)");
      }

      // Successful Auth
      if (authMode === "signup") {
        // Auto-login or ask to sign in? Let's just sign them in.
        setUserName(data.user.name);
        if (data.user.id) setUserId(data.user.id);
        setRole(data.user.role || role); 
        setIsAuthenticated(true);
      } else {
        setUserName(data.user.name);
        if (data.user.id) setUserId(data.user.id);
        setRole(data.user.role);
        setIsAuthenticated(true);
      }
      
      onEnterApp();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleAuthMode = () => {
    setAuthMode(authMode === "signin" ? "signup" : "signin");
    setError("");
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center transition-all duration-700 bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')" }}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[3px]" />
      
      {/* Auth Card */}
      <div className="relative z-10 glass-panel p-10 rounded-[3rem] max-w-md w-full shadow-2xl border-white/30 backdrop-blur-xl flex flex-col items-center">
        {/* Logo */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-3xl mb-4 shadow-lg ring-4 ring-white/30">
          <Books weight="bold" size={32} />
        </div>
        <h1 className="text-4xl font-black mb-2 text-white drop-shadow-lg tracking-tight">Libro</h1>
        <p className="text-white/80 text-sm mb-8">Access your digital library universe.</p>

        {/* Role Switcher */}
        {error && (
            <div className="mb-4 w-full p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm text-center">
              {error}
            </div>
        )}
        <div className="mb-6 w-full">
          <div className="glass-panel p-1 rounded-xl flex relative gap-1 bg-white/20 border-white/20">
            <button
              onClick={() => setRole("user")}
              className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                role === "user"
                  ? "bg-white text-black shadow-md"
                  : "text-white hover:bg-white/10"
              }`}
            >
              <User weight="bold" size={18} /> User
            </button>
            <button
              onClick={() => setRole("admin")}
              className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                role === "admin"
                  ? "bg-white text-black shadow-md"
                  : "text-white hover:bg-white/10"
              }`}
            >
              <ShieldCheck weight="bold" size={18} /> Admin
            </button>
          </div>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          {authMode === "signup" && (
            <div className="relative transition-all duration-300">
              <User weight="bold" className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70" size={18} />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:bg-white/20 focus:border-white/50 transition-all"
              />
            </div>
          )}
          <div className="relative">
            <Envelope weight="bold" className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70" size={18} />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:bg-white/20 focus:border-white/50 transition-all"
            />
          </div>
          <div className="relative">
            <LockKey weight="bold" className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70" size={18} />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:bg-white/20 focus:border-white/50 transition-all"
            />
          </div>
          {authMode === "signup" && (
            <div className="relative transition-all duration-300">
              <LockKeyOpen weight="bold" className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70" size={18} />
              <input
                type="password"
                placeholder="Confirm Password"
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:bg-white/20 focus:border-white/50 transition-all"
              />
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 mt-2 bg-white text-black rounded-xl font-bold text-lg shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 ${
              loading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {loading ? (
              <>Processing...</>
            ) : authMode === "signin" ? (
              <>Sign In <ArrowRight weight="bold" size={20} /></>
            ) : (
              <>Sign Up <UserPlus weight="bold" size={20} /></>
            )}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-white/80">
          <span>{authMode === "signin" ? "Don't have an account?" : "Already have an account?"}</span>
          <button
            onClick={toggleAuthMode}
            className="font-bold text-white hover:underline decoration-2 underline-offset-4"
          >
            {authMode === "signin" ? "Sign Up" : "Sign In"}
          </button>
        </div>
      </div>

      {/* Quote */}
      <div className="absolute bottom-8 w-full px-6 text-center">
        <p className="text-white/80 text-sm md:text-base italic max-w-2xl mx-auto drop-shadow-md quote-fade">
          "A room without books is like a body without a soul." – Cicero
        </p>
      </div>
    </div>
  );
};

export default LandingPage;
