import { useState, useEffect } from "react";
import { Camera, FloppyDisk, Check, Spinner } from "@phosphor-icons/react";
import GlassPanel from "@/components/libro/GlassPanel";
import { useApp } from "@/context/AppContext";

const Profile = () => {
  const { userName, setUserName, userEmail, setUserEmail } = useApp();
  const [localName, setLocalName] = useState(userName);
  const [localEmail, setLocalEmail] = useState(userEmail);
  const [saved, setSaved] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  // Mock user ID - in real app, get from auth context
  const userId = 1;

  const initials = userName.split(" ").map((n) => n[0]).join("").toUpperCase();

  // Load profile data on mount
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await fetch(`http://localhost:3000/api/user/profile?userId=${userId}`);
      const data = await response.json();
      
      if (response.ok && data.user) {
        setLocalName(data.user.name);
        setLocalEmail(data.user.email);
        if (data.user.profile_image) {
          setAvatarUrl(`http://localhost:3000${data.user.profile_image}`);
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`http://localhost:3000/api/user/profile?userId=${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: localName, email: localEmail })
      });

      const data = await response.json();

      if (response.ok) {
        setUserName(localName);
        setUserEmail(localEmail);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } else {
        setError(data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Show preview
      const reader = new FileReader();
      reader.onload = (event) => {
        setAvatarUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Upload to server
      setUploading(true);
      const formData = new FormData();
      formData.append('profileImage', file);

      try {
        const response = await fetch(`http://localhost:3000/api/user/profile/image?userId=${userId}`, {
          method: 'POST',
          body: formData
        });

        const data = await response.json();

        if (response.ok) {
          console.log('Image uploaded successfully:', data.imagePath);
        } else {
          console.error('Upload failed:', data.message);
          setError(data.message || 'Failed to upload image');
        }
      } catch (error) {
        console.error('Error uploading image:', error);
        setError('Network error during upload');
      } finally {
        setUploading(false);
      }
    }
  };

  const handlePasswordChange = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('All password fields are required');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`http://localhost:3000/api/user/profile/password?userId=${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const data = await response.json();

      if (response.ok) {
        setSaved(true);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => setSaved(false), 2000);
      } else {
        setError(data.message || 'Failed to update password');
      }
    } catch (error) {
      console.error('Error updating password:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-6 animate-fadeIn">
      <GlassPanel className="p-8">
        <h2 className="text-3xl font-bold mb-2">My Profile</h2>
        <p className="text-muted-foreground">Manage your account information and settings.</p>
      </GlassPanel>

      <GlassPanel className="p-8 flex flex-col md:flex-row gap-8 items-start">
        {/* Avatar */}
        <div className="flex flex-col items-center gap-4 w-full md:w-auto">
          <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 ring-4 ring-background relative overflow-hidden group">
            {avatarUrl ? (
              <img src={avatarUrl} className="w-full h-full object-cover" alt="Profile" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-white text-4xl font-bold uppercase">
                {initials}
              </div>
            )}
            <div
              className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              onClick={() => document.getElementById("file-upload")?.click()}
            >
              <Camera weight="bold" size={28} className="text-white" />
            </div>
          </div>
          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
          <button
            onClick={() => document.getElementById("file-upload")?.click()}
            className="text-sm font-bold text-primary hover:underline"
          >
            Change Photo
          </button>
        </div>

        {/* Form */}
        <form className="flex-1 w-full space-y-6" onSubmit={handleSave}>
          <div>
            <h3 className="text-lg font-bold mb-4 border-b border-border pb-2">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Full Name</label>
                <input
                  type="text"
                  value={localName}
                  onChange={(e) => setLocalName(e.target.value)}
                  className="w-full p-4 rounded-xl bg-background/50 border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email</label>
                <input
                  type="email"
                  value={localEmail}
                  onChange={(e) => setLocalEmail(e.target.value)}
                  className="w-full p-4 rounded-xl bg-background/50 border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-bold mb-4 border-b border-border pb-2">Security</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-4 rounded-xl bg-background/50 border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-4 rounded-xl bg-background/50 border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-4 rounded-xl bg-background/50 border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>
          {error && (
            <div className="px-4 py-3 bg-failed/10 border border-failed/20 rounded-xl text-failed text-sm">
              {error}
            </div>
          )}
          <div className="pt-4 flex justify-between items-center">
            <button
              type="button"
              onClick={handlePasswordChange}
              disabled={loading}
              className="px-6 py-2 text-sm border border-border rounded-xl font-bold hover:bg-foreground/5 transition-all disabled:opacity-50"
            >
              Update Password
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-8 py-3 rounded-xl font-bold shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 ${
                saved
                  ? "bg-success text-success-foreground"
                  : "bg-primary text-primary-foreground hover:brightness-110"
              }`}
            >
              {loading ? (
                <>
                  <Spinner className="animate-spin" weight="bold" size={18} /> Saving...
                </>
              ) : saved ? (
                <>
                  <Check weight="bold" size={18} /> Saved!
                </>
              ) : (
                <>
                  <FloppyDisk weight="bold" size={18} /> Save Profile
                </>
              )}
            </button>
          </div>
        </form>
      </GlassPanel>
    </section>
  );
};

export default Profile;
