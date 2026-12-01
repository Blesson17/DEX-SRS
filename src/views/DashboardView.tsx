import React, { useMemo, useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { SARAH_PORTRAIT_URL } from '../data/seedData';
import { SafeImage } from '../components/SafeImage';
import { downloadCsv } from '../utils/exportCsv';
import { LeadRecord } from '../types/crm';

export const DashboardView: React.FC = () => {
  const {
    leads,
    invoices,
    actionQueue,
    toggleActionQueueItem,
    createLead,
    setSelectedLeadId,
    setRoute,
    showToast,
  } = useCrm();

  const [dateRange, setDateRange] = useState<'30' | '90' | '365'>('30');
  const [bannerState, setBannerState] = useState<'active' | 'accepted' | 'snoozed' | 'dismissed'>(
    'active'
  );
  const [activeTab, setActiveTab] = useState<'overdue' | 'today' | 'this-week'>('overdue');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form state for Create Lead modal
  const [formTitle, setFormTitle] = useState('');
  const [formOrg, setFormOrg] = useState('');
  const [formContact, setFormContact] = useState('');
  const [formContactTitle, setFormContactTitle] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formArr, setFormArr] = useState('45000');
  const [formPriority, setFormPriority] = useState<LeadRecord['priority']>('High Priority');
  const [formOwner, setFormOwner] = useState('Alex Morgan');

  // Dynamic metrics linked to real app state
  const addedLeadsArr = useMemo(() => {
    const baseIds = new Set(['LEAD-2026-0118', 'LEAD-2026-0119', 'LEAD-2026-0120', 'LEAD-2026-0121']);
    return leads.filter((l) => !baseIds.has(l.id)).reduce((sum, l) => sum + l.estArr, 0);
  }, [leads]);

  const paymentDelta = useMemo(() => {
    const inv104 = invoices.find((i) => i.id === 'INV-2026-0104');
    if (!inv104) return 0;
    const paid = inv104.payments
      .filter((p) => p.status === 'Settled')
      .reduce((s, p) => s + p.amount, 0);
    return paid - 42000;
  }, [invoices]);

  const scaleFactor = dateRange === '30' ? 1 : dateRange === '90' ? 2.4 : 6.1;
  const pipelineValue = Math.round((482500 + addedLeadsArr) * scaleFactor);
  const earnedRevenue = Math.round((194200 + paymentDelta) * scaleFactor);
  const invoicedBalance = Math.max(0, Math.round((68400 - paymentDelta) * (dateRange === '30' ? 1 : 1.35)));
  const winRate = dateRange === '30' ? 34.2 : dateRange === '90' ? 36.8 : 35.4;

  const hotLeads = useMemo(
    () => leads.filter((l) => l.score > 75 && l.id !== 'LEAD-2026-0118').slice(0, 4),
    [leads]
  );

  const tabCounts = useMemo(
    () => ({
      overdue: actionQueue.filter((a) => a.tab === 'overdue' && !a.completed).length,
      today: actionQueue.filter((a) => a.tab === 'today' && !a.completed).length,
      'this-week': actionQueue.filter((a) => a.tab === 'this-week' && !a.completed).length,
    }),
    [actionQueue]
  );

  const visibleActions = useMemo(
    () => actionQueue.filter((a) => a.tab === activeTab),
    [actionQueue, activeTab]
  );

  const handleExport = () => {
    downloadCsv(
      `colakin-pipeline-summary-${dateRange}d.csv`,
      ['Metric', 'Value', 'Period', 'Notes'],
      [
        ['Pipeline Value', `$${pipelineValue.toLocaleString()}`, `${dateRange} Days`, '+12.4% vs last cycle'],
        ['Earned Revenue', `$${earnedRevenue.toLocaleString()}`, `${dateRange} Days`, 'Cash received only'],
        ['Invoiced Balance', `$${invoicedBalance.toLocaleString()}`, `${dateRange} Days`, 'Average 18d to pay'],
        ['Win Rate', `${winRate}%`, `${dateRange} Days`, 'Target 35.0%'],
      ]
    );
    showToast('Executive pipeline summary exported to CSV.', 'success');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formOrg.trim() || !formContact.trim()) {
      showToast('Please complete Lead Title, Organisation, and Contact Name.', 'warning');
      return;
    }
    createLead({
      title: formTitle.trim(),
      organisationName: formOrg.trim(),
      contactName: formContact.trim(),
      contactTitle: formContactTitle.trim() || 'VP Finance',
      contactEmail: formEmail.trim() || 'contact@enterprise.example',
      estArr: Number(formArr) || 45000,
      priority: formPriority,
      owner: formOwner,
    });
    setShowCreateModal(false);
    setFormTitle('');
    setFormOrg('');
    setFormContact('');
    setFormContactTitle('');
    setFormEmail('');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Command & Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md mb-space-lg">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-space-sm flex-wrap">
            <h1 className="font-display text-[28px] lg:text-[32px] leading-10 font-bold text-text-primary tracking-tight">
              Sales Pipeline &amp; Executive Dashboard
            </h1>
            <span className="text-[12px] font-semibold text-primary">
              Manager Deck · BRD-001
            </span>
          </div>
          <p className="text-[14px] text-text-muted">
            Multi-entity revenue intelligence, verified ledger receipts, and accelerated velocity triggers.
          </p>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-space-sm self-start md:self-auto shrink-0 flex-wrap">
          <div className="relative inline-flex items-center bg-surface-container-lowest rounded-lg shadow-sm px-3 py-1.5">
            <span className="material-symbols-outlined text-text-muted text-[18px] mr-2">
              calendar_today
            </span>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as '30' | '90' | '365')}
              className="bg-transparent text-[13px] font-semibold text-text-primary focus:outline-none cursor-pointer pr-5 appearance-none"
              aria-label="Select Date Range"
            >
              <option value="30">Last 30 Days (Current Run)</option>
              <option value="90">Quarter-to-Date (Q3)</option>
              <option value="365">Fiscal Year 2026</option>
            </select>
            <span className="material-symbols-outlined text-text-muted text-[16px] pointer-events-none -ml-4">
              expand_more
            </span>
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-lowest text-text-primary text-[13px] font-semibold shadow-sm hover:bg-surface-container transition-all whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px] text-text-muted">download</span>
            Export
          </button>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold shadow-sm hover:bg-primary transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Create Lead
          </button>
        </div>
      </div>

      {/* Primary Metric Grid (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md mb-space-lg">
        {/* Card 1: Pipeline Value */}
        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="flex items-center justify-between mb-space-sm">
            <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
              Pipeline Value
            </span>
            <span className="inline-flex items-center text-[11px] text-primary font-semibold tabular-nums">
              <span className="material-symbols-outlined text-[15px] mr-0.5">trending_up</span>
              +12.4%
            </span>
          </div>
          <div className="flex items-baseline justify-between mb-space-xs">
            <span className="font-display text-[32px] leading-10 text-text-primary font-extrabold tracking-tight tabular-nums">
              ${pipelineValue.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between pt-space-xs">
            <span className="text-[12px] text-text-muted tabular-nums">vs. $429.2k last cycle</span>
            <svg className="w-24 h-7 text-primary" fill="none" viewBox="0 0 100 28">
              <path
                d="M0 24L18 20L36 22L54 13L72 17L90 6L100 8"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.2"
              />
              <path
                d="M0 24L18 20L36 22L54 13L72 17L90 6L100 8V28H0Z"
                fill="currentColor"
                fillOpacity="0.08"
              />
            </svg>
          </div>
        </div>

        {/* Card 2: Earned Revenue */}
        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between mb-space-sm">
            <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
              Earned Revenue
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-semibold">
              <span className="material-symbols-outlined material-symbols-filled text-[13px]">
                verified
              </span>
              Verified
            </span>
          </div>
          <div className="flex items-baseline justify-between mb-space-xs">
            <span className="font-display text-[32px] leading-10 text-text-primary font-extrabold tracking-tight tabular-nums">
              ${earnedRevenue.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-1.5 pt-space-xs text-text-muted text-[12px]">
            <span className="material-symbols-outlined text-[15px] text-primary">lock_clock</span>
            <span>Cash received only · System enforced</span>
          </div>
        </div>

        {/* Card 3: Invoiced Balance */}
        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between mb-space-sm">
            <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
              Invoiced Balance
            </span>
            <span className="text-[11px] text-on-surface-variant font-semibold tabular-nums">
              {invoices.length + 3} open
            </span>
          </div>
          <div className="flex items-baseline justify-between mb-space-xs">
            <span className="font-display text-[32px] leading-10 text-text-primary font-extrabold tracking-tight tabular-nums">
              ${invoicedBalance.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between pt-space-xs text-[12px] text-text-muted">
            <span>
              Average days to pay:{' '}
              <strong className="text-text-primary font-semibold tabular-nums">18d</strong>
            </span>
            <button
              type="button"
              onClick={() => setRoute('orders')}
              className="text-primary font-semibold hover:underline"
            >
              Ledger
            </button>
          </div>
        </div>

        {/* Card 4: Win Rate */}
        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between mb-space-sm">
            <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
              Win Rate
            </span>
            <span className="inline-flex items-center text-[11px] text-primary font-semibold tabular-nums">
              +2.1% quarterly
            </span>
          </div>
          <div className="flex items-baseline justify-between mb-space-xs">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[32px] leading-10 text-text-primary font-extrabold tracking-tight tabular-nums">
                {winRate}%
              </span>
              <span className="text-[12px] text-text-muted tabular-nums">/ 35.0% target</span>
            </div>
            <div className="relative w-8 h-8 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-surface-container-high"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                />
                <path
                  className="text-primary-container"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={`${winRate}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3.5"
                />
              </svg>
            </div>
          </div>
          <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
            <div className="bg-primary-container h-1.5 rounded-full" style={{ width: '97.7%' }} />
          </div>
        </div>
      </div>

      {/* Intelligent Next-Step Suggestion Banner */}
      {bannerState !== 'dismissed' && (
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-primary-container via-primary to-secondary p-space-md md:p-space-lg text-on-primary shadow-md mb-space-lg">
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-secondary-container/20 blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
            <div className="flex items-start gap-space-md">
              <div className="w-10 h-10 rounded-lg bg-on-primary/10 flex items-center justify-center shrink-0 backdrop-blur-md">
                <span className="material-symbols-outlined text-deal-closing text-[24px]">
                  electric_bolt
                </span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-space-sm flex-wrap mb-1 text-[11px] font-semibold">
                  <span className="px-2 py-0.5 rounded bg-on-primary/20 text-on-primary uppercase tracking-wider">
                    Rule-based deal momentum
                  </span>
                  <span className="text-on-primary-container/90 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">timer</span>
                    Expiring in 48 hours
                  </span>
                </div>
                <h2 className="font-display text-[18px] font-bold tracking-tight text-on-primary">
                  Follow up with Apex Financial on Quote Q-2026-0018 ($42,000 ARR)
                </h2>
                <p className="text-[12px] text-on-primary/85 mt-0.5 max-w-2xl">
                  Customer viewed proposal pricing page 4 times today. Automated lead velocity rule flag: high propensity to commit before month close.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-space-xs shrink-0 pl-12 lg:pl-0 flex-wrap">
              <button
                type="button"
                disabled={bannerState === 'accepted'}
                onClick={() => {
                  setBannerState('accepted');
                  showToast('Follow-up email queued & logged for Apex Financial (Q-2026-0018).', 'success');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-lowest text-text-primary hover:bg-surface-bright text-[13px] font-bold shadow-sm transition-transform active:scale-95 disabled:opacity-90 whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-primary text-[18px]">
                  {bannerState === 'accepted' ? 'check' : 'send'}
                </span>
                {bannerState === 'accepted' ? 'Follow-up Queued' : 'Accept & Send Follow-up'}
              </button>

              <button
                type="button"
                disabled={bannerState === 'snoozed'}
                onClick={() => {
                  setBannerState('snoozed');
                  showToast('Momentum alert snoozed for 24 hours.', 'info');
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-on-primary/15 hover:bg-on-primary/25 text-on-primary text-[13px] font-semibold backdrop-blur-sm transition-colors disabled:opacity-70 whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">schedule</span>
                {bannerState === 'snoozed' ? 'Snoozed (24h)' : 'Snooze 24h'}
              </button>

              <button
                type="button"
                onClick={() => setBannerState('dismissed')}
                aria-label="Dismiss alert"
                className="w-9 h-9 flex items-center justify-center rounded-lg text-on-primary/70 hover:text-on-primary hover:bg-on-primary/15 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6-Stage Sales Path Progress Bar (Pipeline Stepper) */}
      <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm mb-space-lg flex flex-col">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-space-md gap-2">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-[18px] font-bold text-text-primary">
              Pipeline Flow Dynamics
            </span>
            <span className="text-[12px] text-text-muted font-semibold tabular-nums">
              · {58 + leads.length} Active Deals
            </span>
          </div>
          <div className="flex items-center gap-4 text-[12px] text-text-muted flex-wrap">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-primary-container" /> Healthy Pace
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-deal-closing" /> Needs Attention
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-secondary" /> Closed / Paid
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-2 pt-2">
          {[
            {
              step: '01 · Lead',
              count: 20 + leads.length,
              pct: 100,
              barColor: 'bg-primary-container',
              bottomLeft: 'Pool: $118k',
              bottomRight: 'arrow',
              route: 'leads' as const,
            },
            {
              step: '02 · Qualified',
              count: 14,
              pct: 78,
              barColor: 'bg-primary-container',
              bottomLeft: 'Pool: $146k',
              bottomRight: 'arrow',
              route: 'leads' as const,
            },
            {
              step: '03 · Quote',
              count: 9,
              pct: 60,
              barColor: 'bg-deal-closing',
              bottomLeft: 'Pool: $122k',
              bottomRight: '2 closing',
              highlight: true,
              route: 'opportunities' as const,
            },
            {
              step: '04 · Order',
              count: 6,
              pct: 45,
              barColor: 'bg-primary-container',
              bottomLeft: 'Pool: $96k',
              bottomRight: 'arrow',
              route: 'opportunities' as const,
            },
            {
              step: '05 · Invoice',
              count: 5,
              pct: 35,
              barColor: 'bg-secondary',
              bottomLeft: 'Pool: $68.4k',
              bottomRight: '18d avg',
              route: 'orders' as const,
            },
            {
              step: '06 · Paid',
              count: 4,
              pct: 25,
              barColor: 'bg-secondary-fixed-dim',
              bottomLeft: 'Settled: $194k',
              bottomRight: 'check',
              route: 'orders' as const,
            },
          ].map((stage) => (
            <button
              key={stage.step}
              type="button"
              onClick={() => setRoute(stage.route)}
              className="group relative flex flex-col p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-all text-left"
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span
                  className={`text-[11px] uppercase font-bold ${
                    stage.highlight ? 'text-primary' : 'text-text-muted'
                  }`}
                >
                  {stage.step}
                </span>
                <span className="font-display text-[18px] font-bold text-text-primary tabular-nums">
                  {stage.count}
                </span>
              </div>
              <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden mb-2">
                <div
                  className={`h-full ${stage.barColor} rounded-full`}
                  style={{ width: `${stage.pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between w-full text-[12px] text-text-muted">
                <span className="tabular-nums">{stage.bottomLeft}</span>
                {stage.bottomRight === 'arrow' ? (
                  <span className="material-symbols-outlined text-[16px] text-text-muted group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                ) : stage.bottomRight === 'check' ? (
                  <span className="material-symbols-outlined text-[16px] text-secondary">
                    check_circle
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-tertiary">{stage.bottomRight}</span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Asymmetric Workspace Layout (7 cols Actions / 5 cols Hot Leads & Spotlight) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 flex flex-col gap-space-md">
          {/* My Actions Queue */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-space-sm gap-space-sm mb-space-sm">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  format_list_bulleted_add
                </span>
                <h3 className="font-display text-[18px] font-bold text-text-primary">
                  My Actions Queue
                </h3>
              </div>

              {/* Interactive Filter Tabs */}
              <div className="flex items-center p-1 bg-surface-container-low rounded-lg gap-1">
                {(['overdue', 'today', 'this-week'] as const).map((tab) => {
                  const active = activeTab === tab;
                  const label =
                    tab === 'overdue' ? 'Overdue' : tab === 'today' ? 'Today' : 'This Week';
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`px-3 py-1 rounded text-[13px] transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                        active
                          ? 'bg-surface-container-lowest text-text-primary shadow-sm font-semibold'
                          : 'text-text-muted hover:text-text-primary font-medium'
                      }`}
                    >
                      <span>{label}</span>
                      <span
                        className={`text-[11px] font-bold tabular-nums ${
                          tab === 'overdue' ? 'text-error' : 'text-text-muted'
                        }`}
                      >
                        ({tabCounts[tab]})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Rows */}
            <div className="flex flex-col gap-2">
              {visibleActions.map((item) => (
                <div
                  key={item.id}
                  className={`group flex items-start gap-space-sm p-3 rounded-lg bg-surface-bright hover:bg-surface-container-low transition-all ${
                    item.completed ? 'opacity-50' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => {
                      toggleActionQueueItem(item.id);
                      showToast(
                        item.completed
                          ? 'Action reopened.'
                          : `Completed "${item.title}" — logged to audit trail.`,
                        item.completed ? 'info' : 'success'
                      );
                    }}
                    className="mt-1 w-4 h-4 rounded text-primary focus:ring-primary focus:ring-1 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[13px] font-bold text-text-primary truncate ${
                          item.completed ? 'line-through' : ''
                        }`}
                      >
                        {item.title}
                      </span>
                      <span
                        className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded shrink-0 ${
                          item.badgeTone === 'error'
                            ? 'text-error bg-error-container/40'
                            : item.badgeTone === 'amber'
                            ? 'text-tertiary bg-tertiary-fixed/40'
                            : 'text-text-muted bg-surface-container'
                        }`}
                      >
                        {item.badgeText}
                      </span>
                    </div>
                    <p className="text-[12px] text-text-muted mt-0.5 line-clamp-1">
                      {item.description}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-text-muted flex-wrap">
                      {item.arrLabel && (
                        <span className="font-bold text-text-primary font-mono tabular-nums">
                          {item.arrLabel}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">badge</span>
                        {item.assignee}
                      </span>
                      {item.stageBadge && (
                        <span className="text-primary font-semibold">{item.stageBadge}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {item.actionType === 'sign' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!item.completed) toggleActionQueueItem(item.id);
                          showToast('Counter-signature verified and Schedule A executed.', 'success');
                        }}
                        title="Quick Sign & Approve"
                        className="p-1.5 rounded hover:bg-surface-container-high text-primary"
                      >
                        <span className="material-symbols-outlined text-[18px]">verified</span>
                      </button>
                    )}
                    {item.actionType === 'exception' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!item.completed) toggleActionQueueItem(item.id);
                          showToast('Margin exception approved by Manager Alex Morgan.', 'success');
                        }}
                        title="Approve Exception"
                        className="p-1.5 rounded hover:bg-surface-container-high text-tertiary"
                      >
                        <span className="material-symbols-outlined text-[18px]">rule</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setRoute(item.targetRoute || 'leads')}
                      title="View Details"
                      className="p-1.5 rounded hover:bg-surface-container-high text-text-muted hover:text-text-primary"
                    >
                      <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-space-md mt-space-sm flex items-center justify-between text-[12px] text-text-muted">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">info</span>
                Completed actions trigger auto audit logging
              </span>
              <button
                type="button"
                onClick={() => setRoute('audit-trail')}
                className="text-primary text-[13px] font-semibold hover:underline inline-flex items-center gap-1"
              >
                <span>View All Action History</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>

          {/* Executive Quota Pacing by AE */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
            <div className="flex items-center justify-between mb-space-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  equalizer
                </span>
                <h4 className="font-display text-[18px] font-bold text-text-primary">
                  Executive Quota Pacing by AE
                </h4>
              </div>
              <span className="text-[12px] text-text-muted tabular-nums">
                Current Month Target: $220k
              </span>
            </div>

            <div className="space-y-3 pt-1">
              {[
                {
                  name: 'Morgan Alex (Lead AE)',
                  pctLabel: '112% to goal',
                  amount: '$98,500',
                  width: '100%',
                  color: 'bg-primary-container',
                },
                {
                  name: 'Sarah Jenkins (Enterprise)',
                  pctLabel: '82% to goal',
                  amount: '$64,200',
                  width: '82%',
                  color: 'bg-secondary',
                },
                {
                  name: 'David Ramos (Mid-Market)',
                  pctLabel: '58% to goal',
                  amount: '$31,500',
                  width: '58%',
                  color: 'bg-deal-closing',
                },
              ].map((rep) => (
                <div key={rep.name}>
                  <div className="flex items-center justify-between text-[12px] mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-text-primary text-[13px]">
                        {rep.name}
                      </span>
                      <span className="text-text-muted text-[11px] font-mono tabular-nums">
                        {rep.pctLabel}
                      </span>
                    </div>
                    <span className="font-bold text-text-primary font-mono tabular-nums">
                      {rep.amount}
                    </span>
                  </div>
                  <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                    <div className={`${rep.color} h-2 rounded-full`} style={{ width: rep.width }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-5 flex flex-col gap-space-md">
          {/* Hot Leads (Score > 75) */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
            <div className="flex items-center justify-between pb-space-sm mb-space-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-deal-closing text-[22px]">
                  local_fire_department
                </span>
                <div>
                  <h3 className="font-display text-[18px] font-bold text-text-primary">
                    Hot Leads (Score &gt; 75)
                  </h3>
                  <p className="text-[12px] text-text-muted">Awaiting Manager Qualification</p>
                </div>
              </div>
              <span className="text-[12px] text-primary font-bold tabular-nums">
                {hotLeads.length + 1} Priority
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {hotLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="p-3 rounded-lg bg-surface-bright hover:bg-surface-container-low transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display text-[14px] font-bold text-text-primary">
                          {lead.organisationName}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-primary-container text-on-primary font-mono font-bold text-[11px] tabular-nums">
                          Score {lead.score}
                        </span>
                      </div>
                      <p className="text-[12px] text-text-muted mt-0.5">
                        Contact: {lead.contactName} ({lead.contactTitle}) · {lead.title}
                      </p>
                    </div>
                    <span className="font-bold font-mono text-text-primary text-[13px] shrink-0 tabular-nums">
                      ${Math.round(lead.estArr / 1000)}k Est.
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-surface-border/60">
                    <div className="text-text-muted text-[12px]">
                      {lead.scoreFactors[0]?.title || 'High engagement velocity'}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLeadId(lead.id);
                        setRoute('leads');
                      }}
                      className="inline-flex items-center gap-1 text-primary hover:underline text-[13px] font-semibold"
                    >
                      Review <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedLeadId(leads[0].id);
                setRoute('leads');
              }}
              className="w-full mt-3 py-2 rounded-lg bg-surface-container text-text-primary hover:bg-surface-container-high transition-colors text-[13px] font-semibold text-center"
            >
              Open Lead Triage Desk ({20 + leads.length} Unqualified)
            </button>
          </div>

          {/* Account Rep in Lead Card */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
            <div className="flex items-center gap-3">
              <SafeImage
                src={SARAH_PORTRAIT_URL}
                alt="Sarah Jenkins, Lead Enterprise AE"
                fallbackText="SJ"
                className="w-12 h-12 rounded-full object-cover shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] uppercase font-bold text-text-muted">
                  Account Rep in Lead
                </span>
                <span className="font-display text-[15px] font-bold text-text-primary truncate">
                  Sarah Jenkins
                </span>
                <span className="text-[12px] text-text-muted">
                  Closed $140,000 this quarter (Lead velocity record)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Lead Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleCreateSubmit}
            className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">add</span>
                </div>
                <div>
                  <h2 className="font-display text-[18px] font-bold text-text-primary">
                    Create New Lead
                  </h2>
                  <p className="text-[12px] text-text-muted">
                    Registers prospect into pipeline with mandatory next action
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="text-[12px] font-semibold text-text-primary block mb-1">
                  Opportunity / Lead Title *
                </label>
                <input
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Global Multi-Entity Cash Clearing"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px] text-text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-[12px] font-semibold text-text-primary block mb-1">
                  Organisation Name *
                </label>
                <input
                  required
                  value={formOrg}
                  onChange={(e) => setFormOrg(e.target.value)}
                  placeholder="e.g. Meridian Clearing Bank"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px] text-text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-[12px] font-semibold text-text-primary block mb-1">
                  Est. ARR (USD) *
                </label>
                <input
                  required
                  type="number"
                  min={1000}
                  value={formArr}
                  onChange={(e) => setFormArr(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px] font-mono text-text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-[12px] font-semibold text-text-primary block mb-1">
                  Primary Contact Name *
                </label>
                <input
                  required
                  value={formContact}
                  onChange={(e) => setFormContact(e.target.value)}
                  placeholder="e.g. Hannah Abbott"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px] text-text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-[12px] font-semibold text-text-primary block mb-1">
                  Role / Title
                </label>
                <input
                  value={formContactTitle}
                  onChange={(e) => setFormContactTitle(e.target.value)}
                  placeholder="e.g. SVP Finance"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px] text-text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-[12px] font-semibold text-text-primary block mb-1">
                  Work Email
                </label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="h.abbott@meridian.com"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px] text-text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-[12px] font-semibold text-text-primary block mb-1">
                  Assigned Owner
                </label>
                <select
                  value={formOwner}
                  onChange={(e) => setFormOwner(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px] text-text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option>Alex Morgan</option>
                  <option>Sarah Jenkins</option>
                  <option>David Ramos</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-[12px] font-semibold text-text-primary block mb-1">
                  Priority Tier
                </label>
                <div className="flex gap-2">
                  {(['High Priority', 'Medium', 'Standard'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setFormPriority(p)}
                      className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                        formPriority === p
                          ? 'bg-primary-container text-on-primary'
                          : 'bg-surface-container-low text-text-muted hover:text-text-primary'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-text-primary text-[13px] font-semibold hover:bg-surface-container-high"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold hover:bg-primary"
              >
                Create Lead
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
