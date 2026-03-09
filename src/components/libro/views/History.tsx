import { useState, useEffect } from "react";
import GlassPanel from "@/components/libro/GlassPanel";
import TabButton from "@/components/libro/TabButton";
import { WarningCircle, Warning, Clock, Trash, XCircle } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useApp } from "@/context/AppContext";

interface Loan {
  id: number;
  book_id: number;
  title: string;
  borrow_date?: string;
  request_date: string;
  pickup_date?: string;
  return_date?: string;
  status: string;
  type: string;
}

const History = () => {
  const { userId } = useApp();
  const [activeTab, setActiveTab] = useState<"active" | "completed">("active");
  const [activeLoans, setActiveLoans] = useState<Loan[]>([]);
  const [completedHistory, setCompletedHistory] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  // Helper to refresh data
  const fetchHistory = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const resActive = await fetch(`/api/user/loans?userId=${userId}`);
      if (resActive.ok) {
        const data = await resActive.json();
        setActiveLoans(data.loans || []);
      }

      const resHistory = await fetch(`/api/user/loans/history?userId=${userId}`);
      if (resHistory.ok) {
        const data = await resHistory.json();
        setCompletedHistory(data.history || []);
      }
    } catch (error) {
      console.error("Failed to fetch history:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [userId]);

  const handleRequestReturn = async (loanId: number) => {
    if (!confirm("Are you sure you want to request a return for this book?")) return;
    try {
      const res = await fetch(`/api/user/loans/${loanId}/return-request?userId=${userId}`, {
        method: 'POST'
      });
      
      if (res.ok) {
        alert("Return request submitted successfully.");
        fetchHistory(); // Refresh to show updated status if needed
      } else {
        const err = await res.json();
        alert(`Error: ${err.message}`);
      }
    } catch (error) {
      console.error("Return request error:", error);
      alert("Failed to submit return request.");
    }
  };

  const handleDelete = async (loanId: number) => {
    if (!confirm("Are you sure you want to delete/cancel this request?")) return;
    try {
      const res = await fetch(`/api/user/loans/${loanId}?userId=${userId}`, {
        method: 'DELETE'
      });
      
      const data = await res.json();

      if (res.ok) {
        if (data.status === 'cancelled') {
             // Moved to cancelled
             alert("Request cancelled successfully.");
             // Remove from active
             const cancelledLoan = activeLoans.find(l => l.id === loanId);
             if (cancelledLoan) {
                 setActiveLoans(prev => prev.filter(l => l.id !== loanId));
                 const updatedLoan = { ...cancelledLoan, status: 'cancelled', return_date: new Date().toISOString() };
                 setCompletedHistory(prev => [updatedLoan, ...prev]);
             }
        } else {
             // Standard delete (from history)
             const isCompletedTab = activeTab === "completed";
             if (isCompletedTab) {
                 setCompletedHistory(prev => prev.filter(l => l.id !== loanId));
             } else {
                 setActiveLoans(prev => prev.filter(l => l.id !== loanId));
             }
        }
      } else {
        alert(`Error: ${data.message}`);
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete request.");
    }
  };

  const handleClearHistory = async () => {
    if (!confirm("Are you sure you want to clear your ENTIRE completed history? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/user/loans/history?userId=${userId}`, {
        method: 'DELETE'
      });
      
      if (res.ok) {
        setCompletedHistory([]);
        alert("History cleared successfully.");
      } else {
        const err = await res.json();
        alert(`Error: ${err.message}`);
      }
    } catch (error) {
      console.error("Clear history error:", error);
      alert("Failed to clear history.");
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "overdue":
        return <WarningCircle weight="fill" className="text-failed-foreground" />;
      case "damaged":
        return <Warning weight="fill" className="text-pending-foreground" />;
      case "due Soon":
        return <Clock weight="fill" className="text-failed-foreground" />;
      case "cancelled":
        return <XCircle weight="fill" className="text-muted-foreground" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'returned') return "text-success-foreground";
    if (s === 'active') return "text-primary";
    if (s === 'requested') return "text-pending-foreground";
    if (s === 'overdue' || s === 'lost') return "text-failed-foreground";
    if (s === 'cancelled') return "text-muted-foreground";
    return "text-foreground";
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <section className="space-y-6 animate-fadeIn">
      <GlassPanel className="p-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold">Transaction History</h2>
          <p className="text-muted-foreground">Track your borrowing activity and returns.</p>
        </div>
        <div className="flex bg-foreground/5 p-1 rounded-xl">
          <TabButton isActive={activeTab === "active"} onClick={() => setActiveTab("active")}>
            Active Loans
          </TabButton>
          <TabButton isActive={activeTab === "completed"} onClick={() => setActiveTab("completed")}>
            Completed History
          </TabButton>
        </div>
      </GlassPanel>

      {loading ? (
        <div className="p-8 text-center text-muted-foreground">Loading history...</div>
      ) : (
        <>
          {activeTab === "active" && (
            <GlassPanel className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-foreground/5">
                    <tr className="text-xs uppercase text-muted-foreground border-b border-border">
                      <th className="p-4">Book Title</th>
                      <th className="p-4">Request Date</th>
                      <th className="p-4">Pickup Date</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm divide-y divide-border">
                    {activeLoans.map((loan) => (
                      <tr key={loan.id} className="hover:bg-foreground/5">
                        <td className="p-4 font-bold">{loan.title}</td>
                        <td className="p-4 text-muted-foreground">{formatDate(loan.request_date)}</td>
                        <td className="p-4 text-muted-foreground">{formatDate(loan.pickup_date)}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(loan.status)}
                            <span className={cn("font-bold capitalize", getStatusColor(loan.status))}>
                              {loan.status}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 flex items-center gap-2">
                          {loan.status === 'active' && (
                            <button
                              onClick={() => handleRequestReturn(loan.id)}
                              className="px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-bold hover:opacity-90 transition-all"
                            >
                              Request Return
                            </button>
                          )}
                          {loan.status === 'requested' && (
                             <button
                              onClick={() => handleDelete(loan.id)}
                              className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
                              title="Cancel Request"
                            >
                              <Trash size={16} weight="bold" />
                              <span>Cancel</span>
                            </button>
                          )}
                           {loan.status === 'requested' && (
                            <span className="text-xs text-muted-foreground italic ml-2">Pending Approval</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {activeLoans.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <p>No active loans</p>
                </div>
              )}
            </GlassPanel>
          )}

          {activeTab === "completed" && (
            <GlassPanel className="overflow-hidden flex flex-col">
              <div className="p-4 flex justify-end border-b border-border">
                  <button 
                    onClick={handleClearHistory}
                    disabled={completedHistory.length === 0}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-bold bg-red-600 text-white rounded-xl shadow-lg hover:bg-red-700 hover:shadow-red-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <Trash size={18} weight="bold" />
                    Clear All History
                  </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-foreground/5">
                    <tr className="text-xs uppercase text-muted-foreground border-b border-border">
                      <th className="p-4">Book Title</th>
                      <th className="p-4">Return/End Date</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm divide-y divide-border">
                    {completedHistory.map((record) => (
                      <tr key={record.id} className="hover:bg-foreground/5">
                        <td className="p-4 font-bold">{record.title}</td>
                        <td className="p-4 text-muted-foreground">{formatDate(record.return_date || record.request_date)}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(record.status)}
                            <span className={cn("font-bold capitalize", getStatusColor(record.status))}>
                              {record.status}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                             <button
                              onClick={() => handleDelete(record.id)}
                              className="p-2 bg-red-100 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-all shadow-sm"
                              title="Delete Record"
                            >
                              <Trash size={18} weight="bold" />
                            </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {completedHistory.length === 0 && (
                 <div className="text-center py-12 text-muted-foreground">
                  <p>No completed history</p>
                </div>
              )}
            </GlassPanel>
          )}
        </>
      )}
    </section>
  );
};

export default History;
