import { Eye, CreditCard, Money, Bank, Copy } from "@phosphor-icons/react";
import { Payment } from "@/types/paymentManagement";
import { toast } from "sonner";

interface PaymentsTableProps {
  payments: Payment[];
  onViewDetails: (payment: Payment) => void;
  loading?: boolean;
}

const PaymentsTable = ({ payments, onViewDetails, loading }: PaymentsTableProps) => {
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
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'credit_card':
        return <CreditCard weight="fill" size={16} />;
      case 'cash':
        return <Money weight="fill" size={16} />;
      case 'paypal':
        return <Bank weight="fill" size={16} />;
      case 'bank_transfer':
        return <Bank weight="fill" size={16} />;
      default:
        return <Money weight="fill" size={16} />;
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

  const getTypeBadgeClass = (type: string) => {
    switch (type) {
      case 'book_purchase':
        return 'bg-primary/20 text-primary';
      case 'borrowing_fee':
        return 'bg-submitted/20 text-submitted-foreground';
      case 'late_fee':
        return 'bg-failed/20 text-failed-foreground';
      case 'membership_fee':
        return 'bg-success/20 text-success-foreground';
      case 'reservation_fee':
        return 'bg-pending/20 text-pending-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const formatPaymentType = (type: string) => {
    return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const formatPaymentMethod = (method: string) => {
    return method.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-20 bg-foreground/5 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (payments.length === 0) {
    return (
      <div className="text-center py-12">
        <CreditCard className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
        <h3 className="text-xl font-bold mb-2">No Payments Found</h3>
        <p className="text-muted-foreground">No payments match your current filters</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-4 px-4 text-sm font-bold text-muted-foreground">Payment ID</th>
            <th className="text-left py-4 px-4 text-sm font-bold text-muted-foreground">Member</th>
            <th className="text-left py-4 px-4 text-sm font-bold text-muted-foreground">Book/Service</th>
            <th className="text-left py-4 px-4 text-sm font-bold text-muted-foreground">Type</th>
            <th className="text-left py-4 px-4 text-sm font-bold text-muted-foreground">Amount</th>
            <th className="text-left py-4 px-4 text-sm font-bold text-muted-foreground">Method</th>
            <th className="text-left py-4 px-4 text-sm font-bold text-muted-foreground">Status</th>
            <th className="text-left py-4 px-4 text-sm font-bold text-muted-foreground">Date</th>
            <th className="text-left py-4 px-4 text-sm font-bold text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr 
              key={payment.id} 
              className="border-b border-border hover:bg-foreground/5 transition-colors"
            >
              <td className="py-4 px-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm">{payment.payment_id}</span>
                  <button
                    onClick={() => copyToClipboard(payment.payment_id, 'Payment ID')}
                    className="p-1 hover:bg-foreground/10 rounded transition-colors"
                  >
                    <Copy size={14} className="text-muted-foreground" />
                  </button>
                </div>
              </td>
              <td className="py-4 px-4">
                <div>
                  <p className="font-semibold text-sm">{payment.member_name}</p>
                  <p className="text-xs text-muted-foreground">{payment.member_email}</p>
                </div>
              </td>
              <td className="py-4 px-4">
                <p className="text-sm">
                  {payment.book_title || <span className="text-muted-foreground italic">N/A</span>}
                </p>
                {payment.book_author && (
                  <p className="text-xs text-muted-foreground">{payment.book_author}</p>
                )}
              </td>
              <td className="py-4 px-4">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getTypeBadgeClass(payment.payment_type)}`}>
                  {formatPaymentType(payment.payment_type)}
                </span>
              </td>
              <td className="py-4 px-4">
                <span className="font-bold text-sm">
                  {formatCurrency(payment.amount, payment.currency)}
                </span>
              </td>
              <td className="py-4 px-4">
                <div className="flex items-center gap-2">
                  {getPaymentMethodIcon(payment.payment_method)}
                  <span className="text-sm">{formatPaymentMethod(payment.payment_method)}</span>
                </div>
              </td>
              <td className="py-4 px-4">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusBadgeClass(payment.payment_status)}`}>
                  {payment.payment_status.toUpperCase()}
                </span>
              </td>
              <td className="py-4 px-4">
                <span className="text-sm text-muted-foreground">
                  {formatDate(payment.created_at)}
                </span>
              </td>
              <td className="py-4 px-4">
                <button
                  onClick={() => onViewDetails(payment)}
                  className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg text-sm font-semibold hover:bg-primary/20 transition-colors flex items-center gap-2"
                >
                  <Eye weight="bold" size={16} />
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PaymentsTable;
