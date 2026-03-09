import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import GlassPanel from "@/components/libro/GlassPanel";
import { MonthlyRevenue, DistributionData, TopBook } from "@/types/paymentManagement";

interface PaymentChartsProps {
  monthlyRevenue: MonthlyRevenue[];
  statusDistribution: DistributionData[];
  methodDistribution: DistributionData[];
  topBooks: TopBook[];
}

const PaymentCharts = ({ monthlyRevenue, statusDistribution, methodDistribution, topBooks }: PaymentChartsProps) => {
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const statusColors: Record<string, string> = {
    paid: '#10b981',
    pending: '#f59e0b',
    failed: '#ef4444',
    refunded: '#8b5cf6'
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Monthly Revenue Chart */}
      {monthlyRevenue.length > 0 && (
        <GlassPanel className="p-6">
          <h3 className="text-xl font-bold mb-4">Monthly Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={formatCurrency} />
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke="#3b82f6" 
                strokeWidth={2} 
                name="Revenue"
                dot={{ fill: '#3b82f6', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassPanel>
      )}

      {/* Payment Status Distribution */}
      {statusDistribution.length > 0 && (
        <GlassPanel className="p-6">
          <h3 className="text-xl font-bold mb-4">Payment Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ status, count }) => `${status}: ${count}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {statusDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={statusColors[entry.status] || COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </GlassPanel>
      )}

      {/* Payment Method Distribution */}
      {methodDistribution.length > 0 && (
        <GlassPanel className="p-6">
          <h3 className="text-xl font-bold mb-4">Payment Methods</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={methodDistribution}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="method" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6">
                {methodDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </GlassPanel>
      )}

      {/* Top Books by Revenue */}
      {topBooks.length > 0 && (
        <GlassPanel className="p-6">
          <h3 className="text-xl font-bold mb-4">Top Books by Revenue</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topBooks} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis type="number" tickFormatter={formatCurrency} />
              <YAxis dataKey="title" type="category" width={150} />
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Bar dataKey="total_revenue" fill="#10b981" name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </GlassPanel>
      )}
    </div>
  );
};

export default PaymentCharts;
