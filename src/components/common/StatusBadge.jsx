const VARIANT_MAP = {
  Active: 'badge-success',
  Converted: 'badge-success',
  Completed: 'badge-success',
  Qualified: 'badge-purple',
  Contacted: 'badge-info',
  New: 'badge-indigo',
  Pending: 'badge-warning',
  Overdue: 'badge-danger',
  Lost: 'badge-danger',
  Inactive: 'badge-neutral',
  High: 'badge-danger',
  Medium: 'badge-warning',
  Low: 'badge-neutral',
};

export default function StatusBadge({ value }) {
  const cls = VARIANT_MAP[value] || 'badge-neutral';
  return <span className={`badge ${cls}`}>{value}</span>;
}
