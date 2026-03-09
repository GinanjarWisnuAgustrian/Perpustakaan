import { X, Download } from "@phosphor-icons/react";
import { QRCodeSVG } from "qrcode.react";
import { useApp } from "@/context/AppContext";

interface QRCodeModalProps {
  onClose: () => void;
}

const QRCodeModal = ({ onClose }: QRCodeModalProps) => {
  const { userName, userEmail } = useApp();
  
  // Generate member ID from email (mock implementation)
  const memberId = `MEM-${userEmail.substring(0, 5).toUpperCase()}-${Date.now().toString().slice(-4)}`;
  
  const qrData = JSON.stringify({
    memberId,
    name: userName,
    email: userEmail,
  });

  const handleDownload = () => {
    const svg = document.getElementById("qr-code");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL("image/png");

      const downloadLink = document.createElement("a");
      downloadLink.download = `member-qr-${memberId}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="glass-panel p-8 rounded-3xl max-w-md w-full relative bg-background animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-2xl text-muted-foreground hover:text-foreground transition-colors"
        >
          <X size={24} />
        </button>

        <div className="text-center space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-2">Member QR Code</h2>
            <p className="text-sm text-muted-foreground">
              Show this to the librarian for quick identification
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl inline-block">
            <QRCodeSVG
              id="qr-code"
              value={qrData}
              size={200}
              level="H"
              includeMargin={true}
            />
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Member ID:</span>
              <span className="font-bold">{memberId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name:</span>
              <span className="font-bold">{userName}</span>
            </div>
          </div>

          <button
            onClick={handleDownload}
            className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all"
          >
            <Download weight="bold" size={18} />
            Download QR Code
          </button>
        </div>
      </div>
    </div>
  );
};

export default QRCodeModal;
