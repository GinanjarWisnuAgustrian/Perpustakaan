import { useState, useEffect } from "react";
import { Plus, MagnifyingGlass, Funnel, Download, ChartLine, CurrencyDollar } from "@phosphor-icons/react";
import GlassPanel from "@/components/libro/GlassPanel";
import PaymentSummaryCards from "@/components/libro/admin/PaymentSummaryCards";
import PaymentsTable from "@/components/libro/admin/PaymentsTable";
import PaymentDetailsModal from "@/components/libro/admin/PaymentDetailsModal";
import AddPaymentModal from "@/components/libro/admin/AddPaymentModal";
import PaymentCharts from "@/components/libro/admin/PaymentCharts";
import { 
  Payment, 
  PaymentSummary, 
  PaymentFormData,
  PaymentType,
  PaymentMethod,
  PaymentStatus,
  MonthlyRevenue,
  DistributionData,
  TopBook
} from "@/types/paymentManagement";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";

const AdminPayments = () => {
  const { userId } = useApp();
  const [summary, setSummary] = useState<PaymentSummary>({
    total_revenue: 0,
    total_paid: 0,
    total_failed: 0,
    total_refunded: 0,
    total_paying_members: 0,
    average_transaction: 0,
    monthly_revenue: 0,
    monthly_change_percent: 0
  });

  const [payments, setPayments] = useState<Payment[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showCharts, setShowCharts] = useState(false);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentTypeFilter, setPaymentTypeFilter] = useState<PaymentType | "">("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<PaymentStatus | "">("");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<PaymentMethod | "">("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Analytics data
  const [monthlyRevenue, setMonthlyRevenue] = useState<MonthlyRevenue[]>([]);
  const [statusDistribution, setStatusDistribution] = useState<DistributionData[]>([]);
  const [methodDistribution, setMethodDistribution] = useState<DistributionData[]>([]);
  const [topBooks, setTopBooks] = useState<TopBook[]>([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    fetchSummary();
    fetchPayments();
    if (showCharts) {
      fetchAnalytics();
    }
  }, [currentPage, searchTerm, paymentTypeFilter, paymentStatusFilter, paymentMethodFilter, startDate, endDate]);

  const fetchSummary = async () => {
    try {
      const response = await fetch('/api/admin/payments/summary');
      const data = await response.json();
      setSummary(data);
    } catch (error) {
      console.error('Error fetching payment summary:', error);
      toast.error('Failed to load payment summary');
    }
  };

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20'
      });

      if (searchTerm) params.append('search', searchTerm);
      if (paymentTypeFilter) params.append('payment_type', paymentTypeFilter);
      if (paymentStatusFilter) params.append('payment_status', paymentStatusFilter);
      if (paymentMethodFilter) params.append('payment_method', paymentMethodFilter);
      if (startDate) params.append('start_date', startDate);
      if (endDate) params.append('end_date', endDate);

      const response = await fetch(`/api/admin/payments?${params.toString()}`);
      const data = await response.json();
      
      // Ensure amounts are numbers (MySQL returns decimals as strings)
      const mappedPayments = (data.payments || []).map((p: any) => ({
        ...p,
        amount: typeof p.amount === 'string' ? parseFloat(p.amount) : p.amount
      }));

      setPayments(mappedPayments);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotalCount(data.pagination?.total || 0);
    } catch (error) {
      console.error('Error fetching payments:', error);
      toast.error('Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const [revenueRes, distRes, topBooksRes] = await Promise.all([
        fetch('/api/admin/payments/analytics/revenue'),
        fetch('/api/admin/payments/analytics/distribution'),
        fetch('/api/admin/payments/analytics/top-books')
      ]);

      const revenueData = await revenueRes.json();
      const distData = await distRes.json();
      const topBooksData = await topBooksRes.json();

      setMonthlyRevenue(revenueData.monthly_revenue || []);
      setStatusDistribution(distData.status_distribution || []);
      setMethodDistribution(distData.method_distribution || []);
      setTopBooks(topBooksData.top_books || []);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const handleViewDetails = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsDetailsModalOpen(true);
  };

  const handleAddPayment = async (paymentData: PaymentFormData) => {
    try {
      const response = await fetch(`/api/admin/payments?userId=${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create payment');
      }

      toast.success('Payment created successfully');
      setIsAddModalOpen(false);
      fetchSummary();
      fetchPayments();
    } catch (error: any) {
      console.error('Error creating payment:', error);
      toast.error(error.message || 'Failed to create payment');
    }
  };

  const handleUpdateNotes = async (paymentId: number, notes: string) => {
    try {
      const response = await fetch(`/api/admin/payments/${paymentId}?userId=${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_notes: notes })
      });

      if (!response.ok) throw new Error('Failed to update notes');

      toast.success('Notes updated successfully');
      fetchPayments();
    } catch (error) {
      console.error('Error updating notes:', error);
      toast.error('Failed to update notes');
    }
  };

  const handleRefund = async (paymentId: number, reason: string) => {
    try {
      const response = await fetch(`/api/admin/payments/${paymentId}/refund?userId=${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refund_reason: reason })
      });

      if (!response.ok) throw new Error('Failed to process refund');

      toast.success('Payment refunded successfully');
      setIsDetailsModalOpen(false);
      fetchSummary();
      fetchPayments();
    } catch (error) {
      console.error('Error processing refund:', error);
      toast.error('Failed to process refund');
    }
  };

  const handleCardClick = (filter: string) => {
    switch (filter) {
      case 'paid':
        setPaymentStatusFilter('paid');
        break;
      case 'failed':
        setPaymentStatusFilter('failed');
        break;
      case 'refunded':
        setPaymentStatusFilter('refunded');
        break;
      default:
        setPaymentStatusFilter("");
    }
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setPaymentTypeFilter("");
    setPaymentStatusFilter("");
    setPaymentMethodFilter("");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  };

  const hasActiveFilters = searchTerm || paymentTypeFilter || paymentStatusFilter || paymentMethodFilter || startDate || endDate;

  return (
    <section className="space-y-6 animate-fadeIn">
      {/* Header */}
      <GlassPanel className="p-8 relative overflow-hidden bg-gradient-to-r from-transparent to-primary/10">
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-xl">
                <CurrencyDollar className="w-8 h-8 text-primary" weight="duotone" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">Payments Management</h2>
                <p className="text-muted-foreground">Track and manage all payment transactions</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCharts(!showCharts)}
                className={`px-4 py-2 rounded-xl font-semibold transition-all flex items-center gap-2 ${
                  showCharts 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-foreground/10 hover:bg-foreground/20'
                }`}
              >
                <ChartLine weight="bold" size={18} />
                {showCharts ? 'Hide' : 'Show'} Analytics
              </button>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="px-6 py-2 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <Plus weight="bold" size={18} />
                Add Payment
              </button>
            </div>
          </div>
        </div>
      </GlassPanel>

      {/* Summary Cards */}
      <PaymentSummaryCards summary={summary} onCardClick={handleCardClick} />

      {/* Charts Section */}
      {showCharts && (
        <PaymentCharts
          monthlyRevenue={monthlyRevenue}
          statusDistribution={statusDistribution}
          methodDistribution={methodDistribution}
          topBooks={topBooks}
        />
      )}

      {/* Filters */}
      <GlassPanel className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Funnel weight="bold" size={20} className="text-primary" />
              <h3 className="text-lg font-bold">Filters</h3>
            </div>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-sm text-primary hover:underline font-semibold"
              >
                Clear All Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2 p-3 bg-foreground/5 border border-border rounded-xl focus-within:ring-2 focus-within:ring-primary">
                <MagnifyingGlass size={20} className="text-muted-foreground" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by member, email, or payment ID..."
                  className="flex-1 bg-transparent focus:outline-none"
                />
              </div>
            </div>

            {/* Payment Type Filter */}
            <div>
              <select
                value={paymentTypeFilter}
                onChange={(e) => {
                  setPaymentTypeFilter(e.target.value as PaymentType | "");
                  setCurrentPage(1);
                }}
                className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">All Types</option>
                <option value="book_purchase">Book Purchase</option>
                <option value="borrowing_fee">Borrowing Fee</option>
                <option value="late_fee">Late Fee</option>
                <option value="membership_fee">Membership Fee</option>
                <option value="reservation_fee">Reservation Fee</option>
              </select>
            </div>

            {/* Payment Status Filter */}
            <div>
              <select
                value={paymentStatusFilter}
                onChange={(e) => {
                  setPaymentStatusFilter(e.target.value as PaymentStatus | "");
                  setCurrentPage(1);
                }}
                className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>

            {/* Payment Method Filter */}
            <div>
              <select
                value={paymentMethodFilter}
                onChange={(e) => {
                  setPaymentMethodFilter(e.target.value as PaymentMethod | "");
                  setCurrentPage(1);
                }}
                className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">All Methods</option>
                <option value="cash">Cash</option>
                <option value="credit_card">Credit Card</option>
                <option value="paypal">PayPal</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold mb-2 block">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="text-sm font-semibold mb-2 block">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>
      </GlassPanel>

      {/* Payments Table */}
      <GlassPanel className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold">Payment Transactions</h3>
            <p className="text-sm text-muted-foreground">
              Showing {payments.length} of {totalCount} payments
            </p>
          </div>
          <button
            onClick={() => toast.info('Export functionality coming soon')}
            className="px-4 py-2 bg-foreground/10 rounded-xl font-semibold hover:bg-foreground/20 transition-colors flex items-center gap-2"
          >
            <Download weight="bold" size={18} />
            Export
          </button>
        </div>

        <PaymentsTable
          payments={payments}
          onViewDetails={handleViewDetails}
          loading={loading}
        />

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-foreground/10 rounded-lg font-semibold hover:bg-foreground/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-4 py-2 font-semibold">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-foreground/10 rounded-lg font-semibold hover:bg-foreground/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </GlassPanel>

      {/* Modals */}
      <PaymentDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false);
          setSelectedPayment(null);
        }}
        payment={selectedPayment}
        onRefund={handleRefund}
        onUpdateNotes={handleUpdateNotes}
      />

      <AddPaymentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleAddPayment}
      />
    </section>
  );
};

export default AdminPayments;
