export type PaymentType = 'book_purchase' | 'borrowing_fee' | 'late_fee' | 'membership_fee' | 'reservation_fee';
export type PaymentStatus = 'paid' | 'pending' | 'failed' | 'refunded';
export type PaymentMethod = 'cash' | 'credit_card' | 'paypal' | 'bank_transfer';
export type SyncStatus = 'synced' | 'pending_sync' | 'sync_failed';

export interface Payment {
  id: number;
  payment_id: string;
  user_id: number;
  book_id?: number;
  payment_type: PaymentType;
  amount: number;
  currency: string;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  transaction_reference?: string;
  card_last_four?: string;
  billing_address?: any;
  payment_description?: string;
  admin_notes?: string;
  is_offline: boolean;
  sync_status: SyncStatus;
  synced_at?: string;
  created_by?: number;
  created_at: string;
  updated_at: string;
  refunded_at?: string;
  refund_reason?: string;
  // Joined fields
  member_name?: string;
  member_email?: string;
  member_id?: string;
  member_phone?: string;
  member_profile_image?: string;
  book_title?: string;
  book_author?: string;
  book_category?: string;
  book_type?: string;
  book_cover?: string;
  created_by_name?: string;
}

export interface PaymentSummary {
  total_revenue: number;
  total_paid: number;
  total_failed: number;
  total_refunded: number;
  total_paying_members: number;
  average_transaction: number;
  monthly_revenue: number;
  monthly_change_percent: number;
}

export interface PaymentFormData {
  user_id: number;
  payment_type: PaymentType;
  book_id?: number;
  amount: number;
  currency: string;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  transaction_reference?: string;
  payment_description?: string;
  admin_notes?: string;
  is_offline: boolean;
}

export interface PaymentFilters {
  search: string;
  payment_type?: PaymentType;
  payment_status?: PaymentStatus;
  payment_method?: PaymentMethod;
  start_date?: string;
  end_date?: string;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
}

export interface DistributionData {
  status: string;
  count: number;
}

export interface TopBook {
  title: string;
  author: string;
  purchase_count: number;
  total_revenue: number;
}

export interface AuditLogEntry {
  id: number;
  payment_id: number;
  admin_id: number;
  admin_name: string;
  admin_email: string;
  action: string;
  old_value?: any;
  new_value?: any;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}
