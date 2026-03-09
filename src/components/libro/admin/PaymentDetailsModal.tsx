import { X, User, Book, CurrencyDollar, Copy, ArrowCounterClockwise, FloppyDisk } from "@phosphor-icons/react";
import { useState, useEffect } from "react";
import { Payment, AuditLogEntry } from "@/types/paymentManagement";
import GlassPanel from "@/components/libro/GlassPanel";
import { toast } from "sonner";

interface PaymentDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: Payment | null;
  onRefund?: (paymentId: number, reason: string) => void;
  onUpdateNotes?: (paymentId: number, notes: string) => void;
}

const PaymentDetailsModal = ({ isOpen, onClose, payment, onRefund, onUpdateNotes }: PaymentDetailsModalProps) => {
  const [adminNotes, setAdminNotes] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const [showRefundForm, setShowRefundForm] = useState(false);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([]);

  useEffect(() => {
    if (payment) {
      setAdminNotes(payment.admin_notes || "");
      fetchAuditLog(payment.id);
    }
  }, [payment]);

  const fetchAuditLog = async (paymentId: number) => {
    try {
      const response = await fetch(`/api/admin/payments/${paymentId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setAuditLog(data.audit_log || []);
    } catch (error) {
      console.error('Error fetching audit log:', error);
      setAuditLog([]);
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const handleSaveNotes = () => {
    if (payment && onUpdateNotes) {
      onUpdateNotes(payment.id, adminNotes);
    }
  };

  const handleRefund = () => {
    if (payment && onRefund && refundReason.trim()) {
      onRefund(payment.id, refundReason);
      setShowRefundForm(false);
      setRefundReason("");
    } else {
      toast.error("Please provide a refund reason");
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-success text-success-foreground';
      case 'pending':
        return 'bg-pending text-pending-foreground';
      case 'failed':
        return 'bg-failed text-failed-foreground';
      case 'refunded':
        return 'bg-pending/70 text-pending-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getSyncStatusBadge = (status: string) => {
    switch (status) {
      case 'synced':
        return <span className="px-2 py-1 bg-success/20 text-success-foreground rounded text-xs font-semibold">Synced</span>;
      case 'pending_sync':
        return <span className="px-2 py-1 bg-pending/20 text-pending-foreground rounded text-xs font-semibold">Pending Sync</span>;
      case 'sync_failed':
        return <span className="px-2 py-1 bg-failed/20 text-failed-foreground rounded text-xs font-semibold">Sync Failed</span>;
      default:
        return null;
    }
  };

  if (!isOpen || !payment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <GlassPanel className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">Payment Details</h2>
              <p className="text-sm text-muted-foreground">Payment ID: {payment.payment_id}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-foreground/10 rounded-xl transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Member Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-3">
                <User weight="bold" size={20} className="text-primary" />
                <h3 className="text-lg font-bold">Member Information</h3>
              </div>
              
              <div className="space-y-3 bg-foreground/5 p-4 rounded-xl">
                <div className="flex items-center gap-3">
                  {payment.member_profile_image ? (
                    <img 
                      src={payment.member_profile_image} 
                      alt={payment.member_name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                      {payment.member_name?.charAt(0)}
                    </div>
                  )}
                  <div>
                    <p className="font-bold">{payment.member_name}</p>
                    <p className="text-sm text-muted-foreground">{payment.member_email}</p>
                  </div>
                </div>
                
                {payment.member_id && (
                  <div>
                    <p className="text-xs text-muted-foreground">Member ID</p>
                    <p className="font-mono text-sm">{payment.member_id}</p>
                  </div>
                )}

                {payment.member_phone && (
                  <div>
                    <p className="text-xs text-muted-foreground">Phone</p>
                    <p className="text-sm">{payment.member_phone}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Book Information */}
            {payment.book_id && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-3">
                  <Book weight="bold" size={20} className="text-primary" />
                  <h3 className="text-lg font-bold">Book Information</h3>
                </div>
                
                <div className="space-y-3 bg-foreground/5 p-4 rounded-xl">
                  {payment.book_cover && (
                    <img 
                      src={payment.book_cover} 
                      alt={payment.book_title}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  )}
                  
                  <div>
                    <p className="text-xs text-muted-foreground">Title</p>
                    <p className="font-bold">{payment.book_title}</p>
                  </div>

                  {payment.book_author && (
                    <div>
                      <p className="text-xs text-muted-foreground">Author</p>
                      <p className="text-sm">{payment.book_author}</p>
                    </div>
                  )}

                  {payment.book_category && (
                    <div>
                      <p className="text-xs text-muted-foreground">Category</p>
                      <p className="text-sm">{payment.book_category}</p>
                    </div>
                  )}

                  {payment.book_type && (
                    <div>
                      <p className="text-xs text-muted-foreground">Type</p>
                      <span className="px-2 py-1 bg-primary/20 text-primary rounded text-xs font-semibold">
                        {payment.book_type}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Payment Information */}
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-2 mb-3">
              <CurrencyDollar weight="bold" size={20} className="text-primary" />
              <h3 className="text-lg font-bold">Payment Information</h3>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-foreground/5 p-4 rounded-xl">
              <div>
                <p className="text-xs text-muted-foreground">Payment ID</p>
                <div className="flex items-center gap-2">
                  <p className="font-mono text-sm">{payment.payment_id}</p>
                  <button
                    onClick={() => copyToClipboard(payment.payment_id, 'Payment ID')}
                    className="p-1 hover:bg-foreground/10 rounded transition-colors"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Payment Type</p>
                <p className="text-sm font-semibold capitalize">
                  {payment.payment_type.replace(/_/g, ' ')}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Amount</p>
                <p className="text-2xl font-bold text-primary">
                  {formatCurrency(payment.amount, payment.currency)}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Payment Method</p>
                <p className="text-sm font-semibold capitalize">
                  {payment.payment_method.replace(/_/g, ' ')}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusBadgeClass(payment.payment_status)}`}>
                  {payment.payment_status.toUpperCase()}
                </span>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Payment Date</p>
                <p className="text-sm">{formatDate(payment.created_at)}</p>
              </div>

              {payment.transaction_reference && (
                <div>
                  <p className="text-xs text-muted-foreground">Transaction Ref</p>
                  <p className="font-mono text-sm">{payment.transaction_reference}</p>
                </div>
              )}

              {payment.card_last_four && (
                <div>
                  <p className="text-xs text-muted-foreground">Card Last 4</p>
                  <p className="font-mono text-sm">**** {payment.card_last_four}</p>
                </div>
              )}
            </div>
          </div>

          {/* Additional Information */}
          <div className="mt-6 space-y-4">
            <h3 className="text-lg font-bold">Additional Information</h3>

            <div className="space-y-4">
              {/* Admin Notes */}
              <div>
                <label className="text-sm font-semibold mb-2 block">Admin Notes</label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  rows={3}
                  placeholder="Add notes about this payment..."
                />
                <button
                  onClick={handleSaveNotes}
                  className="mt-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
                >
                  <FloppyDisk weight="bold" size={16} />
                  Save Notes
                </button>
              </div>

              {/* Payment Description */}
              {payment.payment_description && (
                <div>
                  <p className="text-sm font-semibold mb-2">Description</p>
                  <p className="text-sm text-muted-foreground bg-foreground/5 p-3 rounded-xl">
                    {payment.payment_description}
                  </p>
                </div>
              )}

              {/* System Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-foreground/5 p-4 rounded-xl">
                <div>
                  <p className="text-xs text-muted-foreground">Created At</p>
                  <p className="text-sm">{formatDate(payment.created_at)}</p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Updated At</p>
                  <p className="text-sm">{formatDate(payment.updated_at)}</p>
                </div>

                {payment.is_offline && (
                  <div>
                    <p className="text-xs text-muted-foreground">Offline Payment</p>
                    {getSyncStatusBadge(payment.sync_status)}
                  </div>
                )}

                {payment.created_by_name && (
                  <div>
                    <p className="text-xs text-muted-foreground">Created By</p>
                    <p className="text-sm">{payment.created_by_name}</p>
                  </div>
                )}

                {payment.refunded_at && (
                  <div>
                    <p className="text-xs text-muted-foreground">Refunded At</p>
                    <p className="text-sm">{formatDate(payment.refunded_at)}</p>
                  </div>
                )}

                {payment.refund_reason && (
                  <div className="col-span-2">
                    <p className="text-xs text-muted-foreground">Refund Reason</p>
                    <p className="text-sm">{payment.refund_reason}</p>
                  </div>
                )}
              </div>

              {/* Audit Log */}
              {auditLog.length > 0 && (
                <div>
                  <p className="text-sm font-semibold mb-2">Activity Log</p>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {auditLog.map((log) => (
                      <div key={log.id} className="text-xs bg-foreground/5 p-2 rounded">
                        <span className="font-semibold">{log.action}</span> by {log.admin_name}
                        <span className="text-muted-foreground ml-2">{formatDate(log.created_at)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex gap-3">
            {payment.payment_status === 'paid' && !showRefundForm && (
              <button
                onClick={() => setShowRefundForm(true)}
                className="px-4 py-2 bg-failed/20 text-failed-foreground rounded-lg font-semibold hover:bg-failed/30 transition-colors flex items-center gap-2"
              >
                <ArrowCounterClockwise weight="bold" size={16} />
                Refund Payment
              </button>
            )}

            {showRefundForm && (
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Enter refund reason..."
                  className="flex-1 p-2 bg-foreground/5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  onClick={handleRefund}
                  className="px-4 py-2 bg-failed text-failed-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity"
                >
                  Confirm Refund
                </button>
                <button
                  onClick={() => {
                    setShowRefundForm(false);
                    setRefundReason("");
                  }}
                  className="px-4 py-2 bg-foreground/10 rounded-lg font-semibold hover:bg-foreground/20 transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              onClick={onClose}
              className="ml-auto px-6 py-2 bg-foreground/10 rounded-lg font-semibold hover:bg-foreground/20 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </GlassPanel>
    </div>
  );
};

export default PaymentDetailsModal;
