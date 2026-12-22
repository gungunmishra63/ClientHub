import { useState } from 'react';
import { ArrowLeft, ArrowRight, DollarSign, TrendingUp } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatCurrency } from '../utils/formatters';
import StatusBadge from '../components/common/StatusBadge';

const STAGES = [
  { key: 'New', label: 'New', color: '#6366f1' },
  { key: 'Contacted', label: 'Contacted', color: '#3b82f6' },
  { key: 'Qualified', label: 'Qualified', color: '#7c3aed' },
  { key: 'Converted', label: 'Converted', color: '#10b981' },
  { key: 'Lost', label: 'Lost', color: '#ef4444' },
];

export default function PipelinePage() {
  const { leads, globalSearch, updateLeadStatus } = useCrm();
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  const q = globalSearch.trim().toLowerCase();
  const visibleLeads = q
    ? leads.filter(
        (l) =>
          l.name?.toLowerCase().includes(q) ||
          l.company?.toLowerCase().includes(q)
      )
    : leads;

  const totalValue = visibleLeads
    .filter((l) => l.status !== 'Lost')
    .reduce((sum, l) => sum + (Number(l.dealValue) || 0), 0);
  const wonValue = visibleLeads
    .filter((l) => l.status === 'Converted')
    .reduce((sum, l) => sum + (Number(l.dealValue) || 0), 0);
  const winRate = visibleLeads.length
    ? Math.round(
        (visibleLeads.filter((l) => l.status === 'Converted').length / visibleLeads.length) * 100
      )
    : 0;

  const handleDrop = (stageKey) => {
    setDragOverStage(null);
    if (!draggedId) return;
    const lead = leads.find((l) => l.id === draggedId);
    if (lead && lead.status !== stageKey) {
      updateLeadStatus(lead, stageKey);
    }
    setDraggedId(null);
  };

  const moveStage = (lead, direction) => {
    const idx = STAGES.findIndex((s) => s.key === lead.status);
    const nextIdx = idx + direction;
    if (nextIdx >= 0 && nextIdx < STAGES.length) {
      updateLeadStatus(lead, STAGES[nextIdx].key);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales Pipeline</h1>
          <p className="page-subtitle">
            Drag and drop deals across stages or use quick arrows to update conversion progress.
          </p>
        </div>
      </div>

      {/* Pipeline Summary Strip */}
      <div className="card" style={{ marginBottom: '22px' }}>
        <div
          className="card-body"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '18px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '28px', flexWrap: 'wrap' }}>
            <div>
              <div className="cell-sub" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <DollarSign size={14} color="var(--accent-primary)" /> Active Pipeline Value
              </div>
              <div style={{ fontSize: '22px', fontWeight: 800 }}>{formatCurrency(totalValue)}</div>
            </div>
            <div>
              <div className="cell-sub" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <TrendingUp size={14} color="var(--success)" /> Won Deals Value
              </div>
              <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--success)' }}>
                {formatCurrency(wonValue)}
              </div>
            </div>
          </div>

          <div style={{ minWidth: '240px', flex: '0 1 320px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', fontWeight: 600, marginBottom: '6px' }}>
              <span>Conversion Progress</span>
              <span style={{ color: 'var(--accent-primary)' }}>{winRate}% Converted</span>
            </div>
            <div style={{ height: '8px', background: 'var(--bg-subtle)', borderRadius: '99px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${winRate}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--accent-primary), var(--success))',
                  borderRadius: '99px',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="pipeline-board">
        {STAGES.map((stage, stageIndex) => {
          const stageLeads = visibleLeads.filter((l) => l.status === stage.key);
          const stageSum = stageLeads.reduce((sum, l) => sum + (Number(l.dealValue) || 0), 0);

          return (
            <div
              key={stage.key}
              className={`pipeline-col ${dragOverStage === stage.key ? 'drag-over' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverStage(stage.key);
              }}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={() => handleDrop(stage.key)}
            >
              <div className="pipeline-col-header">
                <div className="pipeline-col-title">
                  <span
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: stage.color,
                    }}
                  />
                  <span>{stage.label}</span>
                </div>
                <span className="badge badge-neutral">{stageLeads.length}</span>
              </div>
              <div className="pipeline-col-sum">{formatCurrency(stageSum)}</div>

              <div className="pipeline-cards">
                {stageLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="deal-card"
                    draggable
                    onDragStart={() => setDraggedId(lead.id)}
                    onDragEnd={() => {
                      setDraggedId(null);
                      setDragOverStage(null);
                    }}
                  >
                    <div className="deal-card-top">
                      <div className="deal-title">{lead.name}</div>
                      <StatusBadge value={lead.priority} />
                    </div>
                    <div className="deal-company">{lead.company}</div>
                    <div className="deal-value">{formatCurrency(lead.dealValue)}</div>

                    <div className="deal-footer">
                      <span className="badge badge-neutral" style={{ fontSize: '11px' }}>
                        {lead.source}
                      </span>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ padding: '4px' }}
                          disabled={stageIndex === 0}
                          title="Move to previous stage"
                          onClick={() => moveStage(lead, -1)}
                        >
                          <ArrowLeft size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ padding: '4px' }}
                          disabled={stageIndex === STAGES.length - 1}
                          title="Move to next stage"
                          onClick={() => moveStage(lead, 1)}
                        >
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {!stageLeads.length && (
                  <div
                    style={{
                      border: '1px dashed var(--border-strong)',
                      borderRadius: '10px',
                      padding: '24px 12px',
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                      fontSize: '12.5px',
                    }}
                  >
                    Drop deals here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
