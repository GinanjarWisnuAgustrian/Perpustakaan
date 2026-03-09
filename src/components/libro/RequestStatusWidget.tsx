import { useApp } from "@/context/AppContext";
import GlassPanel from "@/components/libro/GlassPanel";
import { CheckCircle, Clock, XCircle } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const RequestStatusWidget = () => {
  const { requests } = useApp();

  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const approvedCount = requests.filter((r) => r.status === "approved").length;
  const rejectedCount = requests.filter((r) => r.status === "rejected").length;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle weight="fill" className="text-success-foreground" />;
      case "rejected":
        return <XCircle weight="fill" className="text-failed-foreground" />;
      default:
        return <Clock weight="fill" className="text-pending-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "text-success-foreground";
      case "rejected":
        return "text-failed-foreground";
      default:
        return "text-pending-foreground";
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    }).format(date);
  };

  return (
    <GlassPanel className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold">My Requests</h3>
        <div className="flex gap-2 text-xs">
          <span className="px-2 py-1 bg-pending/20 text-pending-foreground rounded-full font-bold">
            {pendingCount} Pending
          </span>
          <span className="px-2 py-1 bg-success/20 text-success-foreground rounded-full font-bold">
            {approvedCount} Approved
          </span>
        </div>
      </div>

      <div className="space-y-3 max-h-64 overflow-y-auto">
        {requests.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">No book requests yet</p>
          </div>
        ) : (
          requests.map((request) => (
            <div
              key={request.id}
              className="flex items-start gap-3 p-3 rounded-xl bg-foreground/5 hover:bg-foreground/10 transition-colors"
            >
              <div className="mt-0.5">{getStatusIcon(request.status)}</div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm truncate">{request.bookTitle}</h4>
                <p className="text-xs text-muted-foreground">{request.bookAuthor}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">
                    Requested {formatDate(request.requestDate)}
                  </span>
                  <span className={cn("text-xs font-bold capitalize", getStatusColor(request.status))}>
                    • {request.status}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </GlassPanel>
  );
};

export default RequestStatusWidget;
