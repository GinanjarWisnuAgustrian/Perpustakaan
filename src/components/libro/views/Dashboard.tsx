import { CheckCircle, BookOpen, Clock, WarningCircle, QrCode } from "@phosphor-icons/react";
import { useState } from "react";
import GlassPanel from "@/components/libro/GlassPanel";
import StatusCard from "@/components/libro/StatusCard";
import RequestStatusWidget from "@/components/libro/RequestStatusWidget";
import NotificationsPanel from "@/components/libro/NotificationsPanel";
import QRCodeModal from "@/components/libro/QRCodeModal";
import { useApp } from "@/context/AppContext";

const Dashboard = () => {
  const { userName } = useApp();
  const firstName = userName.split(" ")[0];
  const [showQRModal, setShowQRModal] = useState(false);

  return (
    <section className="space-y-8 animate-fadeIn">
      {/* Header Panel */}
      <GlassPanel className="p-8 relative overflow-hidden">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">Dashboard Overview</h2>
            <p className="text-muted-foreground">
              Welcome back, <span className="font-semibold">{firstName}</span>. Here is your book status today.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <NotificationsPanel />
            <button
              onClick={() => setShowQRModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-all"
            >
              <QrCode weight="bold" size={20} />
              My QR
            </button>
          </div>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-submitted/50 to-transparent" />
      </GlassPanel>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatusCard
          icon={<CheckCircle weight="fill" size={24} />}
          value={14}
          label="Returned"
          variant="success"
        />
        <StatusCard
          icon={<BookOpen weight="fill" size={24} />}
          value={5}
          label="Reading"
          variant="submitted"
        />
        <StatusCard
          icon={<Clock weight="fill" size={24} />}
          value={2}
          label="Due Soon"
          variant="pending"
        />
        <StatusCard
          icon={<WarningCircle weight="fill" size={24} />}
          value={1}
          label="Overdue"
          variant="failed"
        />
      </div>

      {/* Request Status Widget */}
      <RequestStatusWidget />

      {/* QR Code Modal */}
      {showQRModal && <QRCodeModal onClose={() => setShowQRModal(false)} />}
    </section>
  );
};

export default Dashboard;
