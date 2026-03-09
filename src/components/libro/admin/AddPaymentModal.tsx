import { X, MagnifyingGlass, Plus } from "@phosphor-icons/react";
import { useState, useEffect } from "react";
import { PaymentFormData, PaymentType, PaymentMethod, PaymentStatus } from "@/types/paymentManagement";
import GlassPanel from "@/components/libro/GlassPanel";
import { toast } from "sonner";

interface AddPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payment: PaymentFormData) => void;
}

interface Member {
  id: number;
  name: string;
  email: string;
  member_id: string;
}

interface Book {
  id: number;
  title: string;
  author: string;
}

const AddPaymentModal = ({ isOpen, onClose, onSave }: AddPaymentModalProps) => {
  const [formData, setFormData] = useState<PaymentFormData>({
    user_id: 0,
    payment_type: 'book_purchase',
    amount: 0,
    currency: 'USD',
    payment_method: 'cash',
    payment_status: 'paid',
    is_offline: false
  });

  const [members, setMembers] = useState<Member[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [bookSearch, setBookSearch] = useState("");
  const [showMemberDropdown, setShowMemberDropdown] = useState(false);
  const [showBookDropdown, setShowBookDropdown] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchMembers();
      fetchBooks();
    }
  }, [isOpen]);

  const fetchMembers = async () => {
    try {
      const response = await fetch('/api/admin/members');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setMembers(data.members || []);
    } catch (error) {
      console.error('Error fetching members:', error);
      setMembers([]);
    }
  };

  const fetchBooks = async () => {
    try {
      const response = await fetch('/api/admin/books');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setBooks(data.books || []);
    } catch (error) {
      console.error('Error fetching books:', error);
      setBooks([]);
    }
  };

  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
    m.email.toLowerCase().includes(memberSearch.toLowerCase()) ||
    m.member_id?.toLowerCase().includes(memberSearch.toLowerCase())
  );

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(bookSearch.toLowerCase()) ||
    b.author?.toLowerCase().includes(bookSearch.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedMember) {
      toast.error("Please select a member");
      return;
    }

    if (formData.amount <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    const bookRelatedTypes = ['book_purchase', 'borrowing_fee', 'reservation_fee'];
    if (bookRelatedTypes.includes(formData.payment_type) && !selectedBook) {
      toast.error("Please select a book for this payment type");
      return;
    }

    const paymentData: PaymentFormData = {
      ...formData,
      user_id: selectedMember.id,
      book_id: selectedBook?.id
    };

    onSave(paymentData);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      user_id: 0,
      payment_type: 'book_purchase',
      amount: 0,
      currency: 'USD',
      payment_method: 'cash',
      payment_status: 'paid',
      is_offline: false
    });
    setSelectedMember(null);
    setSelectedBook(null);
    setMemberSearch("");
    setBookSearch("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const paymentTypes: { value: PaymentType; label: string }[] = [
    { value: 'book_purchase', label: 'Book Purchase' },
    { value: 'borrowing_fee', label: 'Borrowing Fee' },
    { value: 'late_fee', label: 'Late Fee' },
    { value: 'membership_fee', label: 'Membership Fee' },
    { value: 'reservation_fee', label: 'Reservation Fee' }
  ];

  const paymentMethods: { value: PaymentMethod; label: string }[] = [
    { value: 'cash', label: 'Cash' },
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'paypal', label: 'PayPal' },
    { value: 'bank_transfer', label: 'Bank Transfer' }
  ];

  const paymentStatuses: { value: PaymentStatus; label: string }[] = [
    { value: 'paid', label: 'Paid' },
    { value: 'pending', label: 'Pending' },
    { value: 'failed', label: 'Failed' }
  ];

  const bookRelatedTypes = ['book_purchase', 'borrowing_fee', 'reservation_fee'];
  const requiresBook = bookRelatedTypes.includes(formData.payment_type);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <GlassPanel className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">Add Payment</h2>
              <p className="text-sm text-muted-foreground">Create a new payment record</p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="p-2 hover:bg-foreground/10 rounded-xl transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="space-y-4">
            {/* Member Selection */}
            <div>
              <label className="text-sm font-semibold mb-2 block">
                Member <span className="text-failed">*</span>
              </label>
              <div className="relative">
                <div className="flex items-center gap-2 p-3 bg-foreground/5 border border-border rounded-xl focus-within:ring-2 focus-within:ring-primary">
                  <MagnifyingGlass size={20} className="text-muted-foreground" />
                  <input
                    type="text"
                    value={selectedMember ? `${selectedMember.name} (${selectedMember.email})` : memberSearch}
                    onChange={(e) => {
                      setMemberSearch(e.target.value);
                      setSelectedMember(null);
                      setShowMemberDropdown(true);
                    }}
                    onFocus={() => setShowMemberDropdown(true)}
                    placeholder="Search member by name, email, or ID..."
                    className="flex-1 bg-transparent focus:outline-none"
                  />
                </div>
                
                {showMemberDropdown && !selectedMember && (
                  <div className="absolute z-10 w-full mt-2 bg-background border border-border rounded-xl shadow-lg max-h-60 overflow-y-auto">
                    {filteredMembers.length > 0 ? (
                      filteredMembers.map((member) => (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => {
                            setSelectedMember(member);
                            setShowMemberDropdown(false);
                          }}
                          className="w-full text-left p-3 hover:bg-foreground/5 transition-colors"
                        >
                          <p className="font-semibold">{member.name}</p>
                          <p className="text-sm text-muted-foreground">{member.email}</p>
                          {member.member_id && (
                            <p className="text-xs text-muted-foreground">ID: {member.member_id}</p>
                          )}
                        </button>
                      ))
                    ) : (
                      <p className="p-3 text-muted-foreground text-center">No members found</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Payment Type */}
            <div>
              <label className="text-sm font-semibold mb-2 block">
                Payment Type <span className="text-failed">*</span>
              </label>
              <select
                value={formData.payment_type}
                onChange={(e) => setFormData({ ...formData, payment_type: e.target.value as PaymentType })}
                className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                required
              >
                {paymentTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Book Selection (conditional) */}
            {requiresBook && (
              <div>
                <label className="text-sm font-semibold mb-2 block">
                  Book <span className="text-failed">*</span>
                </label>
                <div className="relative">
                  <div className="flex items-center gap-2 p-3 bg-foreground/5 border border-border rounded-xl focus-within:ring-2 focus-within:ring-primary">
                    <MagnifyingGlass size={20} className="text-muted-foreground" />
                    <input
                      type="text"
                      value={selectedBook ? `${selectedBook.title} by ${selectedBook.author}` : bookSearch}
                      onChange={(e) => {
                        setBookSearch(e.target.value);
                        setSelectedBook(null);
                        setShowBookDropdown(true);
                      }}
                      onFocus={() => setShowBookDropdown(true)}
                      placeholder="Search book by title or author..."
                      className="flex-1 bg-transparent focus:outline-none"
                    />
                  </div>
                  
                  {showBookDropdown && !selectedBook && (
                    <div className="absolute z-10 w-full mt-2 bg-background border border-border rounded-xl shadow-lg max-h-60 overflow-y-auto">
                      {filteredBooks.length > 0 ? (
                        filteredBooks.map((book) => (
                          <button
                            key={book.id}
                            type="button"
                            onClick={() => {
                              setSelectedBook(book);
                              setShowBookDropdown(false);
                            }}
                            className="w-full text-left p-3 hover:bg-foreground/5 transition-colors"
                          >
                            <p className="font-semibold">{book.title}</p>
                            <p className="text-sm text-muted-foreground">{book.author}</p>
                          </button>
                        ))
                      ) : (
                        <p className="p-3 text-muted-foreground text-center">No books found</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Amount and Currency */}
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <label className="text-sm font-semibold mb-2 block">
                  Amount <span className="text-failed">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                  className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="0.00"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block">Currency</label>
                <select
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                  className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="text-sm font-semibold mb-2 block">
                Payment Method <span className="text-failed">*</span>
              </label>
              <select
                value={formData.payment_method}
                onChange={(e) => setFormData({ ...formData, payment_method: e.target.value as PaymentMethod })}
                className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                required
              >
                {paymentMethods.map((method) => (
                  <option key={method.value} value={method.value}>
                    {method.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Status */}
            <div>
              <label className="text-sm font-semibold mb-2 block">
                Payment Status <span className="text-failed">*</span>
              </label>
              <select
                value={formData.payment_status}
                onChange={(e) => setFormData({ ...formData, payment_status: e.target.value as PaymentStatus })}
                className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                required
              >
                {paymentStatuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Transaction Reference */}
            <div>
              <label className="text-sm font-semibold mb-2 block">Transaction Reference (Optional)</label>
              <input
                type="text"
                value={formData.transaction_reference || ''}
                onChange={(e) => setFormData({ ...formData, transaction_reference: e.target.value })}
                className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="TXN-123456"
              />
            </div>

            {/* Payment Description */}
            <div>
              <label className="text-sm font-semibold mb-2 block">Description (Optional)</label>
              <textarea
                value={formData.payment_description || ''}
                onChange={(e) => setFormData({ ...formData, payment_description: e.target.value })}
                className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                rows={3}
                placeholder="Additional payment details..."
              />
            </div>

            {/* Admin Notes */}
            <div>
              <label className="text-sm font-semibold mb-2 block">Admin Notes (Optional)</label>
              <textarea
                value={formData.admin_notes || ''}
                onChange={(e) => setFormData({ ...formData, admin_notes: e.target.value })}
                className="w-full p-3 bg-foreground/5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                rows={2}
                placeholder="Internal notes..."
              />
            </div>

            {/* Offline Payment Checkbox */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_offline"
                checked={formData.is_offline}
                onChange={(e) => setFormData({ ...formData, is_offline: e.target.checked })}
                className="w-4 h-4 rounded border-border"
              />
              <label htmlFor="is_offline" className="text-sm font-semibold cursor-pointer">
                Mark as Offline Payment
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex gap-3">
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <Plus weight="bold" size={20} />
              Create Payment
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-3 bg-foreground/10 rounded-xl font-semibold hover:bg-foreground/20 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </GlassPanel>
    </div>
  );
};

export default AddPaymentModal;
