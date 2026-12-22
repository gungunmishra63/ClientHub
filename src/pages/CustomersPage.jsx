import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2, Edit2, Eye, Mail, MapPin, Phone, Plus, Search, Trash2, Users } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatCurrency, formatDate, getInitials } from '../utils/formatters';
import { validateCustomer } from '../utils/validators';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  company: '',
  location: '',
  category: 'SaaS',
  status: 'Active',
  totalSpent: '',
  notes: '',
};

const CATEGORIES = ['Enterprise', 'SaaS', 'Finance', 'Healthcare', 'Retail', 'Other'];

export default function CustomersPage() {
  const {
    customers,
    globalSearch,
    addCustomer,
    updateCustomer,
    deleteCustomer,
  } = useCrm();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [viewingCustomer, setViewingCustomer] = useState(null);
  const [deletingCustomer, setDeletingCustomer] = useState(null);

  const openAddModal = () => {
    setEditingCustomer(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  };

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      openAddModal();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return customers.filter((c) => {
      const matchesQuery =
        !q ||
        c.name?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.company?.toLowerCase().includes(q) ||
        c.location?.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesCat = categoryFilter === 'All' || c.category === categoryFilter;
      return matchesQuery && matchesStatus && matchesCat;
    });
  }, [customers, search, globalSearch, statusFilter, categoryFilter]);

  const openEditModal = (customer) => {
    setEditingCustomer(customer);
    setForm({
      name: customer.name || '',
      email: customer.email || '',
      phone: customer.phone || '',
      company: customer.company || '',
      location: customer.location || '',
      category: customer.category || 'SaaS',
      status: customer.status || 'Active',
      totalSpent: customer.totalSpent ?? '',
      notes: customer.notes || '',
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateCustomer(form);
    if (Object.keys(validation).length) {
      setErrors(validation);
      return;
    }
    setSaving(true);
    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, form);
      } else {
        await addCustomer(form);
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
          <h1 className="page-title">Customer Directory</h1>
          <p className="page-subtitle">
            Manage client profiles, contact details, segments, and account revenue.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          <span>Add Customer</span>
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
                placeholder="Search by name, company, email, or city..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select auto"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              className="select auto"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>
            Showing {filtered.length} of {customers.length}
          </span>
        </div>

        {filtered.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Company</th>
                  <th>Phone</th>
                  <th>Location</th>
                  <th>Category</th>
                  <th>Revenue</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="cell-user">
                        <div className="avatar">{getInitials(customer.name)}</div>
                        <div>
                          <div className="cell-title">{customer.name}</div>
                          <div className="cell-sub">{customer.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{customer.company}</td>
                    <td>{customer.phone}</td>
                    <td>{customer.location}</td>
                    <td>
                      <span className="badge badge-indigo">{customer.category || 'SaaS'}</span>
                    </td>
                    <td style={{ fontWeight: 700 }}>{formatCurrency(customer.totalSpent)}</td>
                    <td>
                      <StatusBadge value={customer.status} />
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn-ghost"
                          title="View Details"
                          onClick={() => setViewingCustomer(customer)}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          title="Edit Customer"
                          onClick={() => openEditModal(customer)}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          title="Delete Customer"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => setDeletingCustomer(customer)}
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
            icon={Users}
            title="No matching customers"
            description="Try adjusting your search or filters, or add a new customer profile."
            action={
              <button type="button" className="btn btn-primary" onClick={openAddModal}>
                <Plus size={16} />
                <span>Add Customer</span>
              </button>
            }
          />
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingCustomer ? 'Edit Customer Profile' : 'Add New Customer'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="customer-form" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingCustomer ? 'Save Changes' : 'Create Customer'}
            </button>
          </>
        }
      >
        <form id="customer-form" onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Elena Rostova"
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="elena@novacloud.io"
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number *</label>
            <input
              className="input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+1 (415) 890-3412"
            />
            {errors.phone && <span className="form-error">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Company *</label>
            <input
              className="input"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder="NovaCloud Systems"
            />
            {errors.company && <span className="form-error">{errors.company}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Location *</label>
            <input
              className="input"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="San Francisco, CA"
            />
            {errors.location && <span className="form-error">{errors.location}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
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
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Total Revenue ($)</label>
            <input
              className="input"
              type="number"
              min="0"
              value={form.totalSpent}
              onChange={(e) => setForm({ ...form, totalSpent: e.target.value })}
              placeholder="25000"
            />
          </div>

          <div className="form-group full">
            <label className="form-label">Account Notes</label>
            <textarea
              className="textarea"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Key contract details, renewal dates, or preferences..."
            />
          </div>
        </form>
      </Modal>

      {/* View Customer Details Modal */}
      <Modal
        isOpen={Boolean(viewingCustomer)}
        onClose={() => setViewingCustomer(null)}
        title="Customer Profile"
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const target = viewingCustomer;
              setViewingCustomer(null);
              openEditModal(target);
            }}
          >
            <Edit2 size={15} />
            <span>Edit Profile</span>
          </button>
        }
      >
        {viewingCustomer && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div className="avatar lg">{getInitials(viewingCustomer.name)}</div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '18px', fontWeight: 800 }}>{viewingCustomer.name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13.5px' }}>
                  {viewingCustomer.company}
                </p>
              </div>
              <StatusBadge value={viewingCustomer.status} />
            </div>

            <div className="form-grid" style={{ background: 'var(--bg-canvas)', padding: '14px', borderRadius: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                <Mail size={15} color="var(--accent-primary)" />
                <span>{viewingCustomer.email}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                <Phone size={15} color="var(--accent-primary)" />
                <span>{viewingCustomer.phone}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                <MapPin size={15} color="var(--accent-primary)" />
                <span>{viewingCustomer.location}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                <Building2 size={15} color="var(--accent-primary)" />
                <span>{viewingCustomer.category || 'SaaS'}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 14px', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
              <div>
                <div className="cell-sub">Lifetime Revenue</div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--accent-primary)' }}>
                  {formatCurrency(viewingCustomer.totalSpent)}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="cell-sub">Customer Since</div>
                <div style={{ fontWeight: 600 }}>{formatDate(viewingCustomer.createdAt)}</div>
              </div>
            </div>

            <div>
              <div className="form-label" style={{ marginBottom: '6px' }}>
                Notes
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', lineHeight: 1.6 }}>
                {viewingCustomer.notes || 'No notes added for this customer.'}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingCustomer)}
        onClose={() => setDeletingCustomer(null)}
        onConfirm={() => deleteCustomer(deletingCustomer.id, deletingCustomer.name)}
        title="Delete Customer"
        message={`Are you sure you want to remove ${deletingCustomer?.name} from your customer directory? This action cannot be undone.`}
      />
    </div>
  );
}
