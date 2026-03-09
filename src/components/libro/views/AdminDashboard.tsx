import { useEffect, useState } from "react";
import { Books, Users, Tray, WarningOctagon, Plus, FileText, Clock, CheckCircle } from "@phosphor-icons/react";
import GlassPanel from "@/components/libro/GlassPanel";
import StatusCard from "@/components/libro/StatusCard";
import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DashboardStats {
  books: number;
  members: number;
  requests: number;
  issues: number;
}

interface ChartData {
  books_distribution: Array<{ section: string; count: number }>;
  requests_status: Array<{ status: string; count: number }>;
  monthly_activity: Array<{ month: string; count: number }>;
}

interface RecentActivity {
  recent_books: Array<any>;
  recent_members: Array<any>;
  recent_requests: Array<any>;
  recent_issues: Array<any>;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({ books: 0, members: 0, requests: 0, issues: 0 });
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, chartsRes, recentRes] = await Promise.all([
        fetch('/api/admin/dashboard/stats'),
        fetch('/api/admin/dashboard/charts'),
        fetch('/api/admin/dashboard/recent')
      ]);

      const statsData = await statsRes.json();
      const chartsData = await chartsRes.json();
      const recentData = await recentRes.json();

      setStats(statsData);
      setChartData(chartsData);
      setRecentActivity(recentData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const requestStatusColors: Record<string, string> = {
    pending: '#f59e0b',
    approved: '#10b981',
    rejected: '#ef4444',
    completed: '#3b82f6'
  };

  return (
    <section className="space-y-8 animate-fadeIn">
      <GlassPanel className="p-8 relative overflow-hidden bg-gradient-to-r from-transparent to-submitted/10">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-2">Admin Dashboard</h2>
          <p className="text-muted-foreground">System Overview & Analytics</p>
        </div>
        <div className="absolute right-4 top-4">
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-bold hover:opacity-90 transition-opacity flex items-center gap-2">
            <Plus weight="bold" size={18} />
            Quick Actions
          </button>
        </div>
      </GlassPanel>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatusCard
          icon={<Books weight="fill" size={24} />}
          value={stats.books}
          label="Total Books"
          variant="submitted"
        />
        <StatusCard
          icon={<Users weight="fill" size={24} />}
          value={stats.members}
          label="Total Members"
          variant="success"
        />
        <StatusCard
          icon={<Tray weight="fill" size={24} />}
          value={stats.requests}
          label="Pending Requests"
          variant="pending"
        />
        <StatusCard
          icon={<WarningOctagon weight="fill" size={24} />}
          value={stats.issues}
          label="Open Issues"
          variant="failed"
        />
      </div>

      {/* Charts Section */}
      {chartData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Books Distribution */}
          <GlassPanel className="p-6">
            <h3 className="text-xl font-bold mb-4">Books by Section</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData.books_distribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ section, count }) => `${section}: ${count}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {chartData.books_distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </GlassPanel>

          {/* Requests Status */}
          <GlassPanel className="p-6">
            <h3 className="text-xl font-bold mb-4">Requests Overview</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.requests_status}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6">
                  {chartData.requests_status.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={requestStatusColors[entry.status] || '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </GlassPanel>
        </div>
      )}

      {/* Monthly Activity Chart */}
      {chartData && chartData.monthly_activity.length > 0 && (
        <GlassPanel className="p-6">
          <h3 className="text-xl font-bold mb-4">Monthly Activity Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData.monthly_activity}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} name="Requests" />
            </LineChart>
          </ResponsiveContainer>
        </GlassPanel>
      )}

      {/* Recent Activity */}
      {recentActivity && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Requests */}
          <GlassPanel className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Recent Requests</h3>
              <Tray weight="bold" size={20} className="text-muted-foreground" />
            </div>
            <div className="space-y-3">
              {recentActivity.recent_requests.slice(0, 5).map((req) => (
                <div key={req.id} className="flex items-center justify-between p-3 bg-background/40 rounded-lg border border-border">
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{req.member_name}</p>
                    <p className="text-xs text-muted-foreground">{req.book_title}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    req.status === 'pending' ? 'bg-pending text-pending-foreground' :
                    req.status === 'approved' ? 'bg-success text-success-foreground' :
                    req.status === 'rejected' ? 'bg-failed text-failed-foreground' :
                    'bg-submitted text-submitted-foreground'
                  }`}>
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          </GlassPanel>

          {/* Recent Issues */}
          <GlassPanel className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Open Issues</h3>
              <WarningOctagon weight="bold" size={20} className="text-failed" />
            </div>
            <div className="space-y-3">
              {recentActivity.recent_issues.slice(0, 5).map((issue) => (
                <div key={issue.id} className="flex items-center justify-between p-3 bg-background/40 rounded-lg border border-border">
                  <div className="flex-1">
                    <p className="font-semibold text-sm capitalize">{issue.issue_type.replace('_', ' ')}</p>
                    <p className="text-xs text-muted-foreground">{issue.member_name || 'System'}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    issue.severity === 'high' ? 'bg-failed text-failed-foreground' :
                    issue.severity === 'medium' ? 'bg-pending text-pending-foreground' :
                    'bg-success/50 text-success-foreground'
                  }`}>
                    {issue.severity}
                  </span>
                </div>
              ))}
            </div>
          </GlassPanel>
        </div>
      )}

      {/* Quick Stats Footer */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassPanel className="p-4 flex items-center gap-3">
          <Clock weight="fill" size={24} className="text-pending" />
          <div>
            <p className="text-2xl font-bold">{recentActivity?.recent_requests.filter(r => r.status === 'pending').length || 0}</p>
            <p className="text-xs text-muted-foreground">Awaiting Action</p>
          </div>
        </GlassPanel>
        <GlassPanel className="p-4 flex items-center gap-3">
          <CheckCircle weight="fill" size={24} className="text-success" />
          <div>
            <p className="text-2xl font-bold">{recentActivity?.recent_requests.filter(r => r.status === 'completed').length || 0}</p>
            <p className="text-xs text-muted-foreground">Completed Today</p>
          </div>
        </GlassPanel>
        <GlassPanel className="p-4 flex items-center gap-3">
          <FileText weight="fill" size={24} className="text-submitted" />
          <div>
            <p className="text-2xl font-bold">{recentActivity?.recent_books.length || 0}</p>
            <p className="text-xs text-muted-foreground">New Books</p>
          </div>
        </GlassPanel>
        <GlassPanel className="p-4 flex items-center gap-3">
          <Users weight="fill" size={24} className="text-primary" />
          <div>
            <p className="text-2xl font-bold">{recentActivity?.recent_members.length || 0}</p>
            <p className="text-xs text-muted-foreground">New Members</p>
          </div>
        </GlassPanel>
      </div>
    </section>
  );
};

export default AdminDashboard;
