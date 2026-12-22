import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  ArrowUpRight,
  CalendarClock,
  DollarSign,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCrm } from '../context/CrmContext';
import { formatCurrency, formatDate, formatRelativeTime, getInitials, isOverdue } from '../utils/formatters';
import StatusBadge from '../components/common/StatusBadge';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

export default function DashboardPage() {
  const { customers, leads, followUps, activities } = useCrm();
  const navigate = useNavigate();

  const activeCustomers = customers.filter((c) => c.status === 'Active').length;
  const activeLeads = leads.filter((l) => l.status !== 'Converted' && l.status !== 'Lost');
  const convertedLeads = leads.filter((l) => l.status === 'Converted').length;
  const conversionRate = leads.length ? Math.round((convertedLeads / leads.length) * 100) : 0;

  const customerRevenue = customers.reduce((sum, c) => sum + (Number(c.totalSpent) || 0), 0);
  const pipelineValue = activeLeads.reduce((sum, l) => sum + (Number(l.dealValue) || 0), 0);

  const revenueChartData = {
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Monthly Revenue ($)',
        data: [22400, 28900, 31200, 36800, 41500, Math.max(46000, Math.round(customerRevenue * 0.28))],
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.12)',
        tension: 0.38,
        fill: true,
        pointBackgroundColor: '#6366f1',
        pointRadius: 4,
      },
      {
        label: 'Pipeline Value ($)',
        data: [18000, 21500, 27000, 29400, 33000, Math.max(25000, Math.round(pipelineValue * 0.45))],
        borderColor: '#7c3aed',
        backgroundColor: 'rgba(124, 58, 237, 0.04)',
        borderDash: [5, 5],
        tension: 0.38,
        fill: false,
        pointRadius: 3,
      },
    ],
  };

  const leadStages = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
  const stageCounts = leadStages.map(
    (stage) => leads.filter((l) => l.status === stage).length
  );

  const leadBreakdownData = {
    labels: leadStages,
    datasets: [
      {
        data: stageCounts,
        backgroundColor: ['#6366f1', '#3b82f6', '#7c3aed', '#10b981', '#ef4444'],
        borderWidth: 0,
      },
    ],
  };

  const upcomingFollowUps = followUps
    .filter((f) => f.status !== 'Completed')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 4);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Executive Overview</h1>
          <p className="page-subtitle">
            Track customer growth, pipeline velocity, and revenue performance at a glance.
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/leads')}>
            <UserPlus size={16} />
            <span>Manage Leads</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/pipeline')}>
            <span>Open Pipeline</span>
            <ArrowUpRight size={16} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Customers</span>
            <div className="kpi-icon indigo">
              <Users size={20} />
            </div>
          </div>
          <div className="kpi-value">{customers.length}</div>
          <div className="kpi-meta">
            <span className="trend-up">
              <TrendingUp size={14} /> {activeCustomers} active
            </span>
            <span>across all segments</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Active Leads</span>
            <div className="kpi-icon purple">
              <UserPlus size={20} />
            </div>
          </div>
          <div className="kpi-value">{activeLeads.length}</div>
          <div className="kpi-meta">
            <span className="trend-up">{formatCurrency(pipelineValue)}</span>
            <span>in open deals</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Converted Clients</span>
            <div className="kpi-icon emerald">
              <UserCheck size={20} />
            </div>
          </div>
          <div className="kpi-value">{convertedLeads}</div>
          <div className="kpi-meta">
            <span className="trend-up">{conversionRate}% rate</span>
            <span>lead-to-client</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Revenue</span>
            <div className="kpi-icon amber">
              <DollarSign size={20} />
            </div>
          </div>
          <div className="kpi-value">{formatCurrency(customerRevenue)}</div>
          <div className="kpi-meta">
            <span className="trend-up">
              <TrendingUp size={14} /> +14.2%
            </span>
            <span>vs last quarter</span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid-2-1">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Monthly Sales &amp; Revenue</h3>
              <p className="card-subtitle">6-month revenue vs active pipeline trend</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/analytics')}>
              Full Analytics
            </button>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <Line
                data={revenueChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'top', align: 'end' } },
                  scales: {
                    y: {
                      beginAtZero: true,
                      grid: { color: '#f1f5f9' },
                      ticks: { callback: (v) => `$${v / 1000}k` },
                    },
                    x: { grid: { display: false } },
                  },
                }}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Lead Conversion Stats</h3>
              <p className="card-subtitle">Distribution across {leads.length} total leads</p>
            </div>
          </div>
          <div className="card-body">
            <div className="chart-container sm">
              <Doughnut
                data={leadBreakdownData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '66%',
                  plugins: { legend: { position: 'bottom' } },
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Activities + Upcoming Follow-ups */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Recent Customer Activities</h3>
              <p className="card-subtitle">Live audit log of CRM updates</p>
            </div>
          </div>
          <div className="card-body">
            <div className="activity-list">
              {activities.slice(0, 5).map((act) => (
                <div className="activity-item" key={act.id}>
                  <div className="activity-dot">
                    {act.type === 'customer' ? (
                      <Users size={16} />
                    ) : act.type === 'followup' ? (
                      <CalendarClock size={16} />
                    ) : (
                      <UserPlus size={16} />
                    )}
                  </div>
                  <div>
                    <div className="activity-text">{act.message}</div>
                    <div className="activity-time">{formatRelativeTime(act.createdAt)}</div>
                  </div>
                </div>
              ))}
              {!activities.length && (
                <p style={{ color: 'var(--text-muted)' }}>No recent activities recorded yet.</p>
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Upcoming &amp; Overdue Follow-ups</h3>
              <p className="card-subtitle">Next scheduled client touchpoints</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/follow-ups')}>
              View All
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Contact</th>
                  <th>Due</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {upcomingFollowUps.map((item) => {
                  const overdue = isOverdue(item.dueDate, item.status);
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="cell-title">{item.title}</div>
                        <div className="cell-sub">{item.type}</div>
                      </td>
                      <td>{item.contactName}</td>
                      <td>{formatDate(item.dueDate)}</td>
                      <td>
                        <StatusBadge value={overdue ? 'Overdue' : item.status} />
                      </td>
                    </tr>
                  );
                })}
                {!upcomingFollowUps.length && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      All caught up! No pending follow-ups.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Top Customers Snapshot */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Key Customers</h3>
            <p className="card-subtitle">Highest-value accounts in your portfolio</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/customers')}>
            Manage Customers
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Company</th>
                <th>Category</th>
                <th>Location</th>
                <th>Total Revenue</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {[...customers]
                .sort((a, b) => (b.totalSpent || 0) - (a.totalSpent || 0))
                .slice(0, 5)
                .map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="cell-user">
                        <div className="avatar">{getInitials(c.name)}</div>
                        <div>
                          <div className="cell-title">{c.name}</div>
                          <div className="cell-sub">{c.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{c.company}</td>
                    <td>
                      <span className="badge badge-indigo">{c.category || 'General'}</span>
                    </td>
                    <td>{c.location}</td>
                    <td style={{ fontWeight: 700 }}>{formatCurrency(c.totalSpent)}</td>
                    <td>
                      <StatusBadge value={c.status} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
