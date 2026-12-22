import { useMemo, useState } from 'react';
import { CalendarClock, CheckCircle2, Circle, Edit2, Plus, Trash2 } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatDate, isOverdue } from '../utils/formatters';
import { validateFollowUp } from '../utils/validators';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';

const EMPTY_FOLLOWUP = {
  title: '',
  contactName: '',
  type: 'Call',
  dueDate: new Date().toISOString().split('T')[0],
  priority: 'Medium',
  status: 'Pending',
  notes: '',
};

export default function FollowUpsPage() {
  const {
    followUps,
    customers,
    leads,
    addFollowUp,
    updateFollowUp,
    toggleFollowUpStatus,
    deleteFollowUp,
  } = useCrm();

  const [tab, setTab] = useState('upcoming');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FOLLOWUP);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const contactSuggestions = useMemo(() => {
    const names = new Set([
      ...customers.map((c) => c.name),
      ...leads.map((l) => l.name),
    ]);
    return Array.from(names);
  }, [customers, leads]);

  const counts = useMemo(() => {
    const overdue = followUps.filter((f) => isOverdue(f.dueDate, f.status)).length;
    const upcoming = followUps.filter((f) => f.status !== 'Completed' && !isOverdue(f.dueDate, f.status)).length;
    const completed = followUps.filter((f) => f.status === 'Completed').length;
    return { overdue, upcoming, completed };
  }, [followUps]);

  const filtered = useMemo(() => {
    return followUps
      .filter((f) => {
        const overdue = isOverdue(f.dueDate, f.status);
        if (tab === 'overdue') return overdue;
        if (tab === 'upcoming') return f.status !== 'Completed' && !overdue;
        if (tab === 'completed') return f.status === 'Completed';
        return true;
      })
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }, [followUps, tab]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FOLLOWUP);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title || '',
      contactName: item.contactName || '',
      type: item.type || 'Call',
      dueDate: item.dueDate || '',
      priority: item.priority || 'Medium',
      status: item.status || 'Pending',
      notes: item.notes || '',
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateFollowUp(form);
    if (Object.keys(validation).length) {
      setErrors(validation);
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateFollowUp(editing.id, form);
      } else {
        await addFollowUp(form);
      }
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Follow-up Tracking</h1>
          <p className="page-subtitle">
            Schedule calls, meetings, and reminders so no client touchpoint slips through.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} />
          <span>Schedule Follow-up</span>
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${tab === 'upcoming' ? 'active' : ''}`}
              onClick={() => setTab('upcoming')}
            >
              Upcoming ({counts.upcoming})
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'overdue' ? 'active' : ''}`}
              onClick={() => setTab('overdue')}
            >
              Overdue ({counts.overdue})
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'completed' ? 'active' : ''}`}
              onClick={() => setTab('completed')}
            >
              Completed ({counts.completed})
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'all' ? 'active' : ''}`}
              onClick={() => setTab('all')}
            >
              All ({followUps.length})
            </button>
          </div>
        </div>

        {filtered.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ width: '44px' }}>Done</th>
                  <th>Follow-up &amp; Notes</th>
                  <th>Contact</th>
                  <th>Type</th>
                  <th>Due Date</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const overdue = isOverdue(item.dueDate, item.status);
                  const completed = item.status === 'Completed';
                  return (
                    <tr key={item.id}>
                      <td>
                        <button
                          type="button"
                          onClick={() => toggleFollowUpStatus(item)}
                          title={completed ? 'Mark as pending' : 'Mark as completed'}
                          style={{ color: completed ? 'var(--success)' : 'var(--text-muted)' }}
                        >
                          {completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                        </button>
                      </td>
                      <td>
                        <div
                          className="cell-title"
                          style={{ textDecoration: completed ? 'line-through' : 'none' }}
                        >
                          {item.title}
                        </div>
                        {item.notes && <div className="cell-sub">{item.notes}</div>}
                      </td>
                      <td style={{ fontWeight: 500 }}>{item.contactName}</td>
                      <td>
                        <span className="badge badge-indigo">{item.type}</span>
                      </td>
                      <td style={{ color: overdue ? 'var(--danger)' : 'inherit', fontWeight: overdue ? 600 : 400 }}>
                        {formatDate(item.dueDate)}
                      </td>
                      <td>
                        <StatusBadge value={item.priority} />
                      </td>
                      <td>
                        <StatusBadge value={overdue ? 'Overdue' : item.status} />
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => openEdit(item)}
                            title="Edit"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            type="button"
                            className="btn-ghost"
                            style={{ color: 'var(--danger)' }}
                            onClick={() => setDeleting(item)}
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={CalendarClock}
            title={`No ${tab} follow-ups`}
            description="Schedule a call, email, or meeting reminder to stay on top of your accounts."
            action={
              <button type="button" className="btn btn-primary" onClick={openAdd}>
                <Plus size={16} />
                <span>Schedule Follow-up</span>
              </button>
            }
          />
        )}
      </div>

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Follow-up' : 'Schedule Follow-up'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="followup-form" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Schedule'}
            </button>
          </>
        }
      >
        <form id="followup-form" onSubmit={handleSubmit} className="form-grid">
          <div className="form-group full">
            <label className="form-label">Follow-up Title *</label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Send Q1 proposal & pricing deck"
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Customer / Lead *</label>
            <input
              className="input"
              list="crm-contacts"
              value={form.contactName}
              onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              placeholder="Select or type contact name"
            />
            <datalist id="crm-contacts">
              {contactSuggestions.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            {errors.contactName && <span className="form-error">{errors.contactName}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Due Date *</label>
            <input
              className="input"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
            {errors.dueDate && <span className="form-error">{errors.dueDate}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Activity Type</label>
            <select
              className="select"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="Call">Call</option>
              <option value="Email">Email</option>
              <option value="Meeting">Meeting</option>
              <option value="Task">Task</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Priority</label>
            <select
              className="select"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="form-group full">
            <label className="form-label">Notes &amp; Reminders</label>
            <textarea
              className="textarea"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Agenda, talking points, or reminder details..."
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleteFollowUp(deleting.id)}
        title="Delete Follow-up"
        message={`Delete follow-up "${deleting?.title}"?`}
      />
    </div>
  );
}
