import { useMemo, useState } from 'react';
import { ArrowRightCircle, Edit2, Plus, Search, Trash2, UserPlus } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatCurrency, getInitials } from '../utils/formatters';
import { validateLead } from '../utils/validators';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';

const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
const LEAD_SOURCES = ['Website', 'Referral', 'LinkedIn', 'Cold Outreach', 'Event'];
const LEAD_PRIORITIES = ['High', 'Medium', 'Low'];

const EMPTY_LEAD = {
  name: '',
  email: '',
  phone: '',
  company: '',
  source: 'Website',
  priority: 'Medium',
  status: 'New',
  dealValue: '',
  notes: '',
};

export default function LeadsPage() {
  const {
    leads,
    globalSearch,
    addLead,
    updateLead,
    updateLeadStatus,
    convertLeadToCustomer,
    deleteLead,
  } = useCrm();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [form, setForm] = useState(EMPTY_LEAD);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deletingLead, setDeletingLead] = useState(null);

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return leads.filter((l) => {
      const matchesQuery =
        !q ||
        l.name?.toLowerCase().includes(q) ||
        l.email?.toLowerCase().includes(q) ||
        l.company?.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || l.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || l.priority === priorityFilter;
      const matchesSource = sourceFilter === 'All' || l.source === sourceFilter;
      return matchesQuery && matchesStatus && matchesPriority && matchesSource;
    });
  }, [leads, search, globalSearch, statusFilter, priorityFilter, sourceFilter]);

  const openAdd = () => {
    setEditingLead(null);
    setForm(EMPTY_LEAD);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (lead) => {
    setEditingLead(lead);
    setForm({
      name: lead.name || '',
      email: lead.email || '',
      phone: lead.phone || '',
      company: lead.company || '',
      source: lead.source || 'Website',
      priority: lead.priority || 'Medium',
      status: lead.status || 'New',
      dealValue: lead.dealValue ?? '',
      notes: lead.notes || '',
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateLead(form);
    if (Object.keys(validation).length) {
      setErrors(validation);
      return;
    }
    setSaving(true);
    try {
      if (editingLead) {
        await updateLead(editingLead.id, form);
      } else {
        await addLead(form);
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
          <h1 className="page-title">Lead Management</h1>
          <p className="page-subtitle">
            Capture prospects, track lead sources, assign priorities, and convert deals.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} />
          <span>Add Lead</span>
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <div className="search-input-wrap">
              <Search size={16} />
              <input
                className="input"
                type="search"
                placeholder="Search leads by name, company, or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select auto"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              className="select auto"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="All">All Priorities</option>
              {LEAD_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              className="select auto"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
            >
              <option value="All">All Sources</option>
              {LEAD_SOURCES.map((src) => (
                <option key={src} value={src}>
                  {src}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filtered.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Lead</th>
                  <th>Company</th>
                  <th>Source</th>
                  <th>Priority</th>
                  <th>Deal Value</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((lead) => (
                  <tr key={lead.id}>
                    <td>
                      <div className="cell-user">
                        <div className="avatar">{getInitials(lead.name)}</div>
                        <div>
                          <div className="cell-title">{lead.name}</div>
                          <div className="cell-sub">{lead.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{lead.company}</td>
                    <td>
                      <span className="badge badge-neutral">{lead.source}</span>
                    </td>
                    <td>
                      <StatusBadge value={lead.priority} />
                    </td>
                    <td style={{ fontWeight: 700 }}>{formatCurrency(lead.dealValue)}</td>
                    <td>
                      <select
                        className="select auto"
                        style={{ padding: '5px 10px', fontSize: '12.5px', minWidth: '122px' }}
                        value={lead.status}
                        onChange={(e) => updateLeadStatus(lead, e.target.value)}
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="row-actions">
                        {lead.status !== 'Converted' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            title="Convert to Customer"
                            onClick={() => convertLeadToCustomer(lead)}
                          >
                            <ArrowRightCircle size={14} color="var(--success)" />
                            <span>Convert</span>
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn-ghost"
                          title="Edit Lead"
                          onClick={() => openEdit(lead)}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          title="Delete Lead"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => setDeletingLead(lead)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={UserPlus}
            title="No leads found"
            description="No leads match your current filter criteria. Add a new prospect to start tracking."
            action={
              <button type="button" className="btn btn-primary" onClick={openAdd}>
                <Plus size={16} />
                <span>Add Lead</span>
              </button>
            }
          />
        )}
      </div>

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingLead ? 'Edit Lead' : 'Add New Lead'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="lead-form" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingLead ? 'Save Changes' : 'Create Lead'}
            </button>
          </>
        }
      >
        <form id="lead-form" onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label className="form-label">Lead Name *</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Hannah Abbott"
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="hannah@quantumlabs.ai"
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Phone</label>
            <input
              className="input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+1 (415) 709-1123"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Company *</label>
            <input
              className="input"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder="Quantum Labs AI"
            />
            {errors.company && <span className="form-error">{errors.company}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Lead Source</label>
            <select
              className="select"
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
            >
              {LEAD_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Priority</label>
            <select
              className="select"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              {LEAD_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Potential Deal Value ($) *</label>
            <input
              className="input"
              type="number"
              min="0"
              value={form.dealValue}
              onChange={(e) => setForm({ ...form, dealValue: e.target.value })}
              placeholder="36000"
            />
            {errors.dealValue && <span className="form-error">{errors.dealValue}</span>}
          </div>

          <div className="form-group full">
            <label className="form-label">Notes</label>
            <textarea
              className="textarea"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Discovery call notes, requirements, or next steps..."
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingLead)}
        onClose={() => setDeletingLead(null)}
        onConfirm={() => deleteLead(deletingLead.id, deletingLead.name)}
        title="Delete Lead"
        message={`Are you sure you want to delete lead ${deletingLead?.name}?`}
      />
    </div>
  );
}
