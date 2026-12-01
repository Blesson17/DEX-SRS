import React, { useMemo, useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { downloadCsv } from '../utils/exportCsv';
import { AuditTrailEntry } from '../types/crm';

export const AuditTrailView: React.FC = () => {
  const { auditTrail, setRoute, showToast } = useCrm();

  const [category, setCategory] = useState<'ALL' | AuditTrailEntry['category']>('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditTrail.filter((entry) => {
      if (category !== 'ALL' && entry.category !== category) return false;
      if (q) {
        return (
          entry.title.toLowerCase().includes(q) ||
          entry.description.toLowerCase().includes(q) ||
          entry.actor.toLowerCase().includes(q) ||
          entry.shaHash.toLowerCase().includes(q) ||
          entry.nodeOrRef.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [auditTrail, category, query]);

  const handleExport = () => {
    downloadCsv(
      'colakin-immutable-audit-trail.csv',
      ['Timestamp', 'Category', 'Event', 'Actor', 'Reference', 'SHA-256 Hash', 'Description'],
      filtered.map((e) => [
        e.timestamp,
        e.category,
        e.title,
        e.actor,
        e.nodeOrRef,
        e.shaHash,
        e.description,
      ])
    );
    showToast(`Exported ${filtered.length} immutable audit entries to CSV.`, 'success');
  };

  return (
    <div className="flex flex-col gap-space-md w-full">
      <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold text-text-muted mb-1">
            <button
              type="button"
              onClick={() => setRoute('dashboard')}
              className="hover:text-primary"
            >
              Governance
            </button>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="text-text-primary font-semibold">Immutable Audit Trail</span>
          </div>
          <h1 className="font-display text-[28px] font-bold text-text-primary tracking-tight">
            Global Revenue &amp; Compliance Audit Ledger
          </h1>
          <p className="text-[13px] text-text-muted mt-0.5">
            Append-only SHA-256 validated event log across Leads, Quotes, Sales Orders, Invoices, Payments, and Directory merges.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setRoute('orders')}
            className="px-3.5 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-text-primary text-[13px] font-semibold"
          >
            Open Invoice Ledger
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary text-on-primary text-[13px] font-semibold flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            Export Audit Log
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['ALL', 'Payment', 'Invoice', 'Order', 'Quote', 'Lead', 'Directory'] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                  category === cat
                    ? 'bg-primary-container text-on-primary'
                    : 'bg-surface-container-low text-text-muted hover:text-text-primary'
                }`}
              >
                {cat === 'ALL' ? `All Events (${auditTrail.length})` : cat}
              </button>
            )
          )}
        </div>

        <div className="relative w-full sm:w-72">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-[18px]">
            search
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by actor, reference, or hash..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-surface-container-low text-[12px] text-text-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* Event Table */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px] border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-text-muted text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Event &amp; Statutory Detail</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Ref / Node</th>
                <th className="py-3 px-4 text-right">SHA-256 Digest</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {filtered.map((ev) => (
                <tr key={ev.id} className="hover:bg-canvas-slate transition-colors">
                  <td className="py-3.5 px-4 font-mono text-[11px] text-text-muted whitespace-nowrap tabular-nums">
                    {ev.timestamp}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-primary whitespace-nowrap">
                    {ev.category}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-text-primary text-[13px]">{ev.title}</div>
                    <div className="text-text-muted mt-0.5">{ev.description}</div>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-text-primary whitespace-nowrap">
                    {ev.actor}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-text-muted whitespace-nowrap">
                    {ev.nodeOrRef}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-[11px] text-emerald-700 whitespace-nowrap">
                    {ev.shaHash}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
