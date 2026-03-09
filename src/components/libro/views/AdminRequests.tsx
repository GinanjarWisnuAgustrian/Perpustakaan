import { useState, useEffect } from "react";
import { CheckCircle, XCircle, Eye, FlagCheckered } from "@phosphor-icons/react";
import GlassPanel from "@/components/libro/GlassPanel";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface Request {
  id: number;
  request_id: string;
  member_name: string;
  member_email: string;
  book_title: string;
  book_author: string;
  request_type: string;
  status: string;
  request_date: string;
  due_date?: string;
  admin_notes?: string;
}

const AdminRequests = () => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [adminNotes, setAdminNotes] = useState("");

  useEffect(() => {
    fetchRequests();
  }, [currentPage, statusFilter, typeFilter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "10"
      });

      if (statusFilter !== "all") params.append("status", statusFilter);
      if (typeFilter !== "all") params.append("type", typeFilter);

      const response = await fetch(`/api/admin/requests?${params}`);
      const data = await response.json();

      setRequests(data.requests);
      setTotalPages(data.pagination.pages);
    } catch (error) {
      console.error("Error fetching requests:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      const notes = prompt("Admin notes (optional):");
      const response = await fetch(`/api/admin/requests/${id}/approve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin_notes: notes })
      });

      if (response.ok) {
        fetchRequests();
      }
    } catch (error) {
      console.error("Error approving request:", error);
    }
  };

  const handleReject = async (id: number) => {
    const notes = prompt("Rejection reason:");
    if (!notes) return;

    try {
      const response = await fetch(`/api/admin/requests/${id}/reject`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin_notes: notes })
      });

      if (response.ok) {
        fetchRequests();
      }
    } catch (error) {
      console.error("Error rejecting request:", error);
    }
  };

  const handleComplete = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/requests/${id}/complete`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ return_date: new Date().toISOString().split('T')[0] })
      });

      if (response.ok) {
        fetchRequests();
      }
    } catch (error) {
      console.error("Error completing request:", error);
    }
  };

  const openViewModal = async (request: Request) => {
    setViewModalOpen(true);

    try {
      const response = await fetch(`/api/admin/requests/${request.id}`);
      const data = await response.json();
      setSelectedRequest(data);
      setAdminNotes(data.admin_notes || "");
    } catch (error) {
      console.error("Error fetching request details:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-pending text-pending-foreground';
      case 'approved': return 'bg-success text-success-foreground';
      case 'rejected': return 'bg-failed text-failed-foreground';
      case 'completed': return 'bg-submitted text-submitted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getRequestTypeColor = (type: string) => {
    switch (type) {
      case 'borrow': return 'bg-primary text-primary-foreground';
      case 'return': return 'bg-success text-success-foreground';
      case 'reservation': return 'bg-pending text-pending-foreground';
      case 'extension': return 'bg-submitted text-submitted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <section className="space-y-6 animate-fadeIn">
      <GlassPanel className="p-8">
        <h2 className="text-3xl font-bold mb-2">Requests Management</h2>
        <p className="text-muted-foreground">Manage member borrowing requests</p>
      </GlassPanel>

      {/* Filters */}
      <GlassPanel className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="borrow">Borrow</SelectItem>
              <SelectItem value="return">Return</SelectItem>
              <SelectItem value="reservation">Reservation</SelectItem>
              <SelectItem value="extension">Extension</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <div className="flex-1 text-sm text-muted-foreground">
              Showing {requests.length} requests
            </div>
          </div>
        </div>
      </GlassPanel>

      {/* Requests Table */}
      <GlassPanel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-xs uppercase text-muted-foreground border-b border-border bg-foreground/5">
                <th className="p-4">Request ID</th>
                <th className="p-4">Member</th>
                <th className="p-4">Book</th>
                <th className="p-4">Type</th>
                <th className="p-4">Date</th>
                <th className="p-4">Due Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground">
                    Loading...
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground">
                    No requests found
                  </td>
                </tr>
              ) : (
                requests.map((request) => (
                  <tr key={request.id} className="hover:bg-foreground/5">
                    <td className="p-4 font-mono text-xs">{request.request_id}</td>
                    <td className="p-4">
                      <div>
                        <p className="font-semibold">{request.member_name}</p>
                        <p className="text-xs text-muted-foreground">{request.member_email}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <div>
                        <p className="font-semibold">{request.book_title}</p>
                        <p className="text-xs text-muted-foreground">{request.book_author}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold capitalize ${getRequestTypeColor(request.request_type)}`}>
                        {request.request_type}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-muted-foreground">
                      {new Date(request.request_date).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-xs text-muted-foreground">
                      {request.due_date ? new Date(request.due_date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold capitalize ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openViewModal(request)}
                          className="p-2 hover:bg-background/60 rounded transition-colors"
                          title="View Details"
                        >
                          <Eye weight="bold" size={16} />
                        </button>
                        {request.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(request.id)}
                              className="p-2 hover:bg-background/60 rounded transition-colors text-success"
                              title="Approve"
                            >
                              <CheckCircle weight="bold" size={16} />
                            </button>
                            <button
                              onClick={() => handleReject(request.id)}
                              className="p-2 hover:bg-background/60 rounded transition-colors text-failed"
                              title="Reject"
                            >
                              <XCircle weight="bold" size={16} />
                            </button>
                          </>
                        )}
                        {request.status === 'approved' && (
                          <button
                            onClick={() => handleComplete(request.id)}
                            className="p-2 hover:bg-background/60 rounded transition-colors text-primary"
                            title="Mark as Completed"
                          >
                            <FlagCheckered weight="bold" size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 p-4 border-t border-border">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        )}
      </GlassPanel>

      {/* View Request Details Modal */}
      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Request Details</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-6">
              {/* Request Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Request ID</p>
                  <p className="font-mono font-bold">{selectedRequest.request_id}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Type</p>
                  <span className={`inline-block px-2 py-1 rounded text-xs font-bold capitalize ${getRequestTypeColor(selectedRequest.request_type)}`}>
                    {selectedRequest.request_type}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <span className={`inline-block px-2 py-1 rounded text-xs font-bold capitalize ${getStatusColor(selectedRequest.status)}`}>
                    {selectedRequest.status}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Request Date</p>
                  <p className="font-semibold">{new Date(selectedRequest.request_date).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Member Info */}
              <div>
                <h4 className="font-bold mb-2">Member Information</h4>
                <div className="grid grid-cols-2 gap-4 p-4 bg-background/40 rounded-lg border border-border">
                  <div>
                    <p className="text-xs text-muted-foreground">Name</p>
                    <p className="font-semibold">{selectedRequest.member_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p>{selectedRequest.member_email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Member ID</p>
                    <p className="font-mono">{selectedRequest.member_id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Phone</p>
                    <p>{selectedRequest.member_phone || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Book Info */}
              <div>
                <h4 className="font-bold mb-2">Book Information</h4>
                <div className="grid grid-cols-2 gap-4 p-4 bg-background/40 rounded-lg border border-border">
                  <div>
                    <p className="text-xs text-muted-foreground">Title</p>
                    <p className="font-semibold">{selectedRequest.book_title}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Author</p>
                    <p>{selectedRequest.book_author}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">ISBN</p>
                    <p className="font-mono text-sm">{selectedRequest.isbn}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Category</p>
                    <p>{selectedRequest.category}</p>
                  </div>
                </div>
              </div>

              {/* Admin Notes */}
              <div>
                <Label>Admin Notes</Label>
                <Textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add notes about this request..."
                  className="min-h-[100px]"
                  disabled
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                {selectedRequest.status === 'pending' && (
                  <>
                    <Button
                      onClick={() => {
                        handleApprove(selectedRequest.id);
                        setViewModalOpen(false);
                      }}
                      className="flex-1 bg-success hover:bg-success/90"
                    >
                      <CheckCircle weight="bold" size={18} className="mr-2" />
                      Approve
                    </Button>
                    <Button
                      onClick={() => {
                        handleReject(selectedRequest.id);
                        setViewModalOpen(false);
                      }}
                      variant="destructive"
                      className="flex-1"
                    >
                      <XCircle weight="bold" size={18} className="mr-2" />
                      Reject
                    </Button>
                  </>
                )}
                {selectedRequest.status === 'approved' && (
                  <Button
                    onClick={() => {
                      handleComplete(selectedRequest.id);
                      setViewModalOpen(false);
                    }}
                    className="flex-1"
                  >
                    <FlagCheckered weight="bold" size={18} className="mr-2" />
                    Mark as Completed
                  </Button>
                )}
                <Button variant="outline" onClick={() => setViewModalOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default AdminRequests;
