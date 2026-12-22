import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  CalendarClock,
  Kanban,
  Layers,
  LayoutDashboard,
  LogOut,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCrm } from '../../context/CrmContext';
import { isOverdue } from '../../utils/formatters';

export default function Sidebar({ isOpen, onClose }) {
  const { isDemoMode, logout } = useAuth();
  const { customers, leads, followUps, seedSampleData } = useCrm();

  const overdueOrPending = followUps.filter(
    (f) => f.status !== 'Completed' || isOverdue(f.dueDate, f.status)
  ).length;

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/customers', label: 'Customers', icon: Users, badge: customers.length },
    { to: '/leads', label: 'Leads', icon: UserPlus, badge: leads.length },
    { to: '/pipeline', label: 'Sales Pipeline', icon: Kanban },
    { to: '/follow-ups', label: 'Follow-ups', icon: CalendarClock, badge: overdueOrPending },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-logo">
            <div className="brand-icon">
              <Layers size={19} />
            </div>
            <div>
              <span className="brand-name">ClientHub</span>
              <span className="brand-tag">CRM Suite</span>
            </div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            style={{ color: '#cbd5e1', borderColor: 'rgba(255,255,255,0.14)' }}
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Workspace</div>
          {navItems.map(({ to, label, icon: Icon, badge, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-item-left">
                <Icon size={18} />
                <span>{label}</span>
              </span>
              {typeof badge === 'number' && badge > 0 && (
                <span className="nav-badge">{badge}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="mode-pill">
            <span className={`mode-dot ${isDemoMode ? 'demo' : ''}`} />
            <span>{isDemoMode ? 'Demo Workspace (Local)' : 'Firebase Connected'}</span>
          </div>
          <button
            type="button"
            className="nav-item"
            style={{ width: '100%', marginBottom: '6px' }}
            onClick={seedSampleData}
          >
            <span className="nav-item-left">
              <Sparkles size={17} />
              <span>Load Sample Data</span>
            </span>
          </button>
          <button
            type="button"
            className="nav-item"
            style={{ width: '100%', color: '#fca5a5' }}
            onClick={logout}
          >
            <span className="nav-item-left">
              <LogOut size={17} />
              <span>Sign Out</span>
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
