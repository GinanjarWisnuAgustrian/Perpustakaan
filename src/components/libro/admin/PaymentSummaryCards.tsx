import { CurrencyDollar, CheckCircle, XCircle, ArrowCounterClockwise, Users } from "@phosphor-icons/react";
import StatusCard from "@/components/libro/StatusCard";
import { PaymentSummary } from "@/types/paymentManagement";

interface PaymentSummaryCardsProps {
  summary: PaymentSummary;
  onCardClick?: (filter: string) => void;
}

const PaymentSummaryCards = ({ summary, onCardClick }: PaymentSummaryCardsProps) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      <div 
        className="cursor-pointer transition-transform hover:scale-105"
        onClick={() => onCardClick?.('all')}
      >
        <StatusCard
          icon={<CurrencyDollar weight="fill" size={24} />}
          value={formatCurrency(summary.total_revenue)}
          label="Total Revenue"
          variant="submitted"
          subtitle={
            summary.monthly_change_percent !== 0 ? (
              <span className={summary.monthly_change_percent > 0 ? "text-success" : "text-failed"}>
                {summary.monthly_change_percent > 0 ? "+" : ""}
                {summary.monthly_change_percent.toFixed(1)}% this month
              </span>
            ) : undefined
          }
        />
      </div>

      <div 
        className="cursor-pointer transition-transform hover:scale-105"
        onClick={() => onCardClick?.('paid')}
      >
        <StatusCard
          icon={<CheckCircle weight="fill" size={24} />}
          value={summary.total_paid}
          label="Paid Transactions"
          variant="success"
          subtitle={`Avg: ${formatCurrency(summary.average_transaction)}`}
        />
      </div>

      <div 
        className="cursor-pointer transition-transform hover:scale-105"
        onClick={() => onCardClick?.('failed')}
      >
        <StatusCard
          icon={<XCircle weight="fill" size={24} />}
          value={summary.total_failed}
          label="Failed Transactions"
          variant="failed"
        />
      </div>

      <div 
        className="cursor-pointer transition-transform hover:scale-105"
        onClick={() => onCardClick?.('refunded')}
      >
        <StatusCard
          icon={<ArrowCounterClockwise weight="fill" size={24} />}
          value={summary.total_refunded}
          label="Refunded"
          variant="pending"
        />
      </div>

      <div 
        className="cursor-pointer transition-transform hover:scale-105"
        onClick={() => onCardClick?.('members')}
      >
        <StatusCard
          icon={<Users weight="fill" size={24} />}
          value={summary.total_paying_members}
          label="Paying Members"
          variant="submitted"
        />
      </div>
    </div>
  );
};

export default PaymentSummaryCards;
