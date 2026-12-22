import { Bell, Menu, Plus, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCrm } from '../../context/CrmContext';
import { getInitials, isOverdue } from '../../utils/formatters';

export default function Topbar({ onOpenMenu }) {
  const { user } = useAuth();
  const { globalSearch, setGlobalSearch, followUps } = useCrm();
  const navigate = useNavigate();

  const overdueCount = followUps.filter((f) => isOverdue(f.dueDate, f.status)).length;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <div className="topbar-search">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search customers, leads, or companies..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => navigate('/customers?action=new')}
        >
          <Plus size={15} />
          <span>New Customer</span>
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ position: 'relative', padding: '8px 10px' }}
          onClick={() => navigate('/follow-ups')}
          title={overdueCount ? `${overdueCount} overdue follow-ups` : 'Follow-up reminders'}
        >
          <Bell size={16} />
          {overdueCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -4,
                right: -4,
                background: 'var(--danger)',
                color: '#fff',
                fontSize: '10px',
                fontWeight: 700,
                width: '17px',
                height: '17px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {overdueCount}
            </span>
          )}
        </button>

        <div className="user-chip">
          <div className="avatar">{getInitials(user?.displayName || user?.email)}</div>
          <div className="user-meta">
            <span className="user-name">{user?.displayName || 'Account Manager'}</span>
            <span className="user-role">{user?.isDemo ? 'Demo Admin' : user?.email}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
