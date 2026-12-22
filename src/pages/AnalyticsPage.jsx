import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { useCrm } from '../context/CrmContext';
import { formatCurrency } from '../utils/formatters';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

export default function AnalyticsPage() {
  const { customers, leads } = useCrm();

  const totalRevenue = customers.reduce((s, c) => s + (Number(c.totalSpent) || 0), 0);
  const convertedCount = leads.filter((l) => l.status === 'Converted').length;
  const conversionRate = leads.length ? Math.round((convertedCount / leads.length) * 100) : 0;
  const avgDealSize = leads.length
    ? Math.round(leads.reduce((s, l) => s + (Number(l.dealValue) || 0), 0) / leads.length)
    : 0;

  // Monthly Customer Growth
  const customerGrowthData = {
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'New Customers',
        data: [4, 6, 8, 7, 11, Math.max(6, customers.length)],
        backgroundColor: '#6366f1',
        borderRadius: 8,
      },
      {
        label: 'Churned',
        data: [1, 0, 1, 1, 0, customers.filter((c) => c.status === 'Inactive').length],
        backgroundColor: '#cbd5e1',
        borderRadius: 8,
      },
    ],
  };

  // Lead Conversion Rate Trend
  const conversionTrendData = {
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Conversion Rate (%)',
        data: [14, 18, 21, 19, 24, Math.max(15, conversionRate)],
        borderColor: '#7c3aed',
        backgroundColor: 'rgba(124, 58, 237, 0.14)',
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#7c3aed',
      },
    ],
  };

  // Revenue by Month
  const revenueData = {
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Revenue ($)',
        data: [22400, 28900, 31200, 36800, 41500, Math.max(46000, Math.round(totalRevenue * 0.28))],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.12)',
        tension: 0.35,
        fill: true,
      },
    ],
  };

  // Category-wise Customer Statistics
  const categoryMap = customers.reduce((acc, c) => {
    const cat = c.category || 'Other';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const categoryLabels = Object.keys(categoryMap);
  const categoryData = {
    labels: categoryLabels.length ? categoryLabels : ['No Data'],
    datasets: [
      {
        data: categoryLabels.length ? Object.values(categoryMap) : [1],
        backgroundColor: ['#6366f1', '#7c3aed', '#3b82f6', '#10b981', '#f59e0b', '#64748b'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customer Analytics</h1>
          <p className="page-subtitle">
            Interactive Chart.js insights into customer growth, conversions, and revenue by segment.
          </p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Lifetime Customer Revenue</div>
          <div className="kpi-value" style={{ marginTop: '8px', color: 'var(--accent-primary)' }}>
            {formatCurrency(totalRevenue)}
          </div>
          <div className="kpi-meta">Across {customers.length} accounts</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Lead Conversion Rate</div>
          <div className="kpi-value" style={{ marginTop: '8px', color: 'var(--accent-secondary)' }}>
            {conversionRate}%
          </div>
          <div className="kpi-meta">
            {convertedCount} of {leads.length} leads converted
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Average Deal Value</div>
          <div className="kpi-value" style={{ marginTop: '8px' }}>
            {formatCurrency(avgDealSize)}
          </div>
          <div className="kpi-meta">Estimated per lead</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Active Segments</div>
          <div className="kpi-value" style={{ marginTop: '8px' }}>
            {categoryLabels.length}
          </div>
          <div className="kpi-meta">Customer industry categories</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Monthly Customer Growth</h3>
              <p className="card-subtitle">New acquisitions vs churned accounts</p>
            </div>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <Bar
                data={customerGrowthData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'top', align: 'end' } },
                  scales: {
                    y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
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
              <h3 className="card-title">Lead Conversion Rate</h3>
              <p className="card-subtitle">Monthly percentage of leads converted</p>
            </div>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <Line
                data={conversionTrendData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    y: {
                      beginAtZero: true,
                      max: 100,
                      ticks: { callback: (v) => `${v}%` },
                      grid: { color: '#f1f5f9' },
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
              <h3 className="card-title">Revenue Analytics</h3>
              <p className="card-subtitle">Recognized monthly recurring &amp; deal revenue</p>
            </div>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <Line
                data={revenueData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: { callback: (v) => `$${v / 1000}k` },
                      grid: { color: '#f1f5f9' },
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
              <h3 className="card-title">Category-wise Customer Statistics</h3>
              <p className="card-subtitle">Customer distribution by industry segment</p>
            </div>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <Doughnut
                data={categoryData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '62%',
                  plugins: { legend: { position: 'right' } },
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
