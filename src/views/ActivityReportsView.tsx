import React, { useMemo, useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { downloadCsv } from '../utils/exportCsv';

type PeriodRange = '30' | '90' | '180' | '390';
type Grouping = 'week' | 'month';
type Dimension = 'owner' | 'country' | 'leadType';

interface RepMetric {
  id: string;
  initials: string;
  avatarBg: string;
  name: string;
  role: string;
  country: string;
  leadType: string;
  leadsWorked: number;
  approaches: number;
  demosDone: number;
  qualified: number;
  oppsMinted: number;
  winRate: string;
  overdueActs: number;
  attainmentLabel: string;
  attainmentPct: number;
  barColor: string;
}

const REP_DATA: RepMetric[] = [
  {
    id: 'rep-am',
    initials: 'AM',
    avatarBg: 'bg-primary/10 text-primary',
    name: 'Alex Morgan',
    role: 'Lead Strategic AE',
    country: 'US',
    leadType: 'Inbound Enterprise',
    leadsWorked: 112,
    approaches: 98,
    demosDone: 34,
    qualified: 28,
    oppsMinted: 19,
    winRate: '38.4%',
    overdueActs: 0,
    attainmentLabel: '$1.45M',
    attainmentPct: 116,
    barColor: 'bg-primary',
  },
  {
    id: 'rep-sj',
    initials: 'SJ',
    avatarBg: 'bg-secondary-container/20 text-secondary',
    name: 'Sarah Jenkins',
    role: 'Enterprise Rep · UK/Nordics',
    country: 'UK / EMEA',
    leadType: 'Outbound Executive',
    leadsWorked: 94,
    approaches: 86,
    demosDone: 28,
    qualified: 22,
    oppsMinted: 15,
    winRate: '32.1%',
    overdueActs: 1,
    attainmentLabel: '$1.18M',
    attainmentPct: 98,
    barColor: 'bg-primary-container',
  },
  {
    id: 'rep-dr',
    initials: 'DR',
    avatarBg: 'bg-surface-container text-text-primary',
    name: 'David Ramos',
    role: 'Mid-Market Specialist',
    country: 'US',
    leadType: 'Direct Referral',
    leadsWorked: 82,
    approaches: 74,
    demosDone: 18,
    qualified: 14,
    oppsMinted: 8,
    winRate: '24.6%',
    overdueActs: 2,
    attainmentLabel: '$720k',
    attainmentPct: 80,
    barColor: 'bg-secondary-container',
  },
  {
    id: 'rep-mv',
    initials: 'MV',
    avatarBg: 'bg-surface-container text-text-primary',
    name: 'Marcus Vance',
    role: 'Inbound SDR / BD',
    country: 'UK / EMEA',
    leadType: 'Inbound Enterprise',
    leadsWorked: 54,
    approaches: 84,
    demosDone: 14,
    qualified: 11,
    oppsMinted: 6,
    winRate: '28.0%',
    overdueActs: 0,
    attainmentLabel: '$410k',
    attainmentPct: 102,
    barColor: 'bg-primary-container',
  },
];

export const ActivityReportsView: React.FC = () => {
  const { setRoute, showToast } = useCrm();

  const [period, setPeriod] = useState<PeriodRange>('90');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [grouping, setGrouping] = useState<Grouping>('month');
  const [dimension, setDimension] = useState<Dimension>('owner');
  const [onlyZeroOverdue, setOnlyZeroOverdue] = useState(false);
  const [showFiltersPopover, setShowFiltersPopover] = useState(false);
  const [repSearch, setRepSearch] = useState('');
  const [selectedRepTimeline, setSelectedRepTimeline] = useState<RepMetric | null>(null);

  const periodLabels: Record<PeriodRange, string> = {
    '30': 'Last 30 Days',
    '90': 'Last 90 Days (Current Quarter)',
    '180': 'Last 180 Days',
    '390': 'Trailing 13 Months (Audit)',
  };

  const multiplier = period === '30' ? 0.4 : period === '90' ? 1 : period === '180' ? 1.9 : 3.6;

  const kpiApproaches = Math.round(342 * multiplier);
  const kpiResponses = Math.round(188 * multiplier);
  const kpiDemos = Math.round(94 * multiplier);
  const kpiVelocity = period === '30' ? 12.8 : period === '90' ? 14.2 : period === '180' ? 15.1 : 15.6;

  const chartBuckets = useMemo(() => {
    if (grouping === 'week') {
      return [
        {
          label: 'Week 46 (Nov)',
          touches: '138 touches',
          call: 62,
          mail: 86,
          demo: 34,
          meet: 30,
          footerLeft: 'Stage Gate: Leads',
          footerRight: '7 Qualified',
          highlight: false,
        },
        {
          label: 'Week 47 (Nov)',
          touches: '154 touches',
          call: 70,
          mail: 91,
          demo: 42,
          meet: 36,
          footerLeft: 'Stage Gate: Leads',
          footerRight: '9 Qualified',
          highlight: false,
        },
        {
          label: 'Week 48 (Nov)',
          touches: '172 touches',
          call: 80,
          mail: 95,
          demo: 50,
          meet: 44,
          footerLeft: 'Stage Gate: Leads',
          footerRight: '11 Qualified',
          highlight: false,
        },
        {
          label: 'Week 49 (Dec)',
          touches: 'Closing Sprint',
          call: 90,
          mail: 94,
          demo: 64,
          meet: 54,
          footerLeft: 'Stage Gate: Won',
          footerRight: '$420k Arr',
          highlight: true,
        },
      ];
    }
    return [
      {
        label: 'September 2026',
        touches: '428 touches',
        call: 52,
        mail: 84,
        demo: 22,
        meet: 28,
        footerLeft: 'Stage Gate: Leads',
        footerRight: '18 Qualified',
        highlight: false,
      },
      {
        label: 'October 2026',
        touches: '512 touches',
        call: 64,
        mail: 92,
        demo: 34,
        meet: 38,
        footerLeft: 'Stage Gate: Leads',
        footerRight: '24 Qualified',
        highlight: false,
      },
      {
        label: 'November 2026',
        touches: '590 touches',
        call: 76,
        mail: 98,
        demo: 48,
        meet: 44,
        footerLeft: 'Stage Gate: Leads',
        footerRight: '31 Qualified',
        highlight: false,
      },
      {
        label: 'December 2026',
        touches: 'Closing Sprint',
        call: 88,
        mail: 90,
        demo: 60,
        meet: 52,
        footerLeft: 'Stage Gate: Won',
        footerRight: '$1.42M Arr',
        highlight: true,
      },
    ];
  }, [grouping]);

  const filteredReps = useMemo(() => {
    const q = repSearch.trim().toLowerCase();
    return REP_DATA.filter((r) => {
      if (onlyZeroOverdue && r.overdueActs > 0) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q) ||
        r.country.toLowerCase().includes(q) ||
        r.leadType.toLowerCase().includes(q)
      );
    });
  }, [repSearch, onlyZeroOverdue]);

  const handleExportReport = () => {
    downloadCsv(
      `colakin-activity-performance-${period}d.csv`,
      [
        'Rep Name',
        'Role',
        'Leads Worked',
        'Approaches',
        'Demos Done',
        'Qualified',
        'Opps Minted',
        'Win Rate',
        'Overdue Acts',
        'Quota Attainment',
      ],
      filteredReps.map((r) => [
        r.name,
        r.role,
        r.leadsWorked,
        r.approaches,
        r.demosDone,
        r.qualified,
        r.oppsMinted,
        r.winRate,
        r.overdueActs,
        `${r.attainmentLabel} (${r.attainmentPct}%)`,
      ])
    );
    showToast('Activity & Performance Report exported to CSV.', 'success');
  };

  return (
    <div className="flex flex-col gap-space-md w-full -mt-2">
      {/* Top Breadcrumb & Status Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-y-2">
        <div className="flex items-center gap-space-xs text-[11px] font-semibold text-text-muted">
          <button type="button" onClick={() => setRoute('dashboard')} className="hover:text-primary">
            Analytics &amp; Governance
          </button>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span>Reports &amp; Analytics</span>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span className="text-text-primary font-semibold">
            Activity &amp; Performance Reports
          </span>
        </div>
        <div className="flex items-center gap-space-sm text-[11px]">
          <span className="text-on-surface-variant font-medium">
            Manager Deck · DEX-SRS-001 compliant
          </span>
          <span className="text-primary font-semibold flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">verified</span>
            FR-RPT-004 Active
          </span>
        </div>
      </div>

      {/* Header Section with Title & Controls */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm">
        <div className="flex flex-col max-w-2xl">
          <div className="flex items-center gap-space-sm flex-wrap">
            <h1 className="font-display text-[26px] lg:text-[32px] leading-tight text-text-primary font-bold tracking-tight">
              Activity &amp; Performance Reports
            </h1>
            <span className="px-2 py-0.5 rounded bg-surface-container-low text-text-muted text-[11px] font-semibold border border-surface-border">
              Q3-Q4 Live
            </span>
          </div>
          <p className="text-[14px] text-text-muted mt-1">
            Comprehensive touchpoint intelligence, stage velocity, rep activity benchmarks, and audit-verified conversion metrics across assigned revenue territories.
          </p>
        </div>

        {/* Control Toolbar */}
        <div className="flex flex-wrap items-center gap-space-xs shrink-0">
          {/* Date Selector Dropdown */}
          <div className="relative inline-block">
            <button
              type="button"
              onClick={() => setDropdownOpen((p) => !p)}
              className="flex items-center gap-2 bg-surface-container-low hover:bg-surface-container text-text-primary px-3 py-2 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px] text-text-muted">
                calendar_today
              </span>
              <span>{periodLabels[period]}</span>
              <span className="material-symbols-outlined text-[16px] text-text-muted">
                expand_more
              </span>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-1 w-64 bg-surface-container-lowest rounded-lg shadow-xl border border-surface-border py-1 z-30 text-[13px]">
                <div className="px-3 py-1.5 text-text-muted text-[11px] uppercase font-bold">
                  Report Period Range
                </div>
                {(['30', '90', '180', '390'] as PeriodRange[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setPeriod(key);
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-surface-container-low ${
                      period === key ? 'text-primary font-semibold bg-primary/5' : 'text-text-primary'
                    }`}
                  >
                    <span>{periodLabels[key]}</span>
                    {period === key && (
                      <span className="material-symbols-outlined text-[16px]">check</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Period Grouping */}
          <div className="bg-surface-container-low p-0.5 rounded-lg flex items-center">
            <button
              type="button"
              onClick={() => setGrouping('week')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                grouping === 'week'
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              By Week
            </button>
            <button
              type="button"
              onClick={() => setGrouping('month')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                grouping === 'month'
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              By Month
            </button>
          </div>

          {/* Dimension Split */}
          <div className="bg-surface-container-low p-0.5 rounded-lg flex items-center">
            {(
              [
                { id: 'owner', label: 'By Owner' },
                { id: 'country', label: 'By Country' },
                { id: 'leadType', label: 'By Lead Type' },
              ] as const
            ).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDimension(d.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  dimension === d.id
                    ? 'bg-primary-container text-on-primary'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* Filters Popover Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowFiltersPopover((p) => !p)}
              className="flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-text-primary px-3 py-2 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">
                filter_list
              </span>
              <span>Filters</span>
              <span className="text-[11px] text-primary font-bold tabular-nums">
                ({onlyZeroOverdue ? '1' : '4'})
              </span>
            </button>

            {showFiltersPopover && (
              <div className="absolute right-0 mt-1 w-64 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-border p-3 z-30 flex flex-col gap-2">
                <div className="text-[12px] font-bold text-text-primary">Governance Filters</div>
                <label className="flex items-center gap-2 text-[12px] text-text-primary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyZeroOverdue}
                    onChange={(e) => setOnlyZeroOverdue(e.target.checked)}
                    className="rounded text-primary"
                  />
                  <span>Zero overdue SLA violations only</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowFiltersPopover(false)}
                  className="mt-1 px-3 py-1 rounded bg-primary-container text-on-primary text-[11px] font-semibold self-end"
                >
                  Apply
                </button>
              </div>
            )}
          </div>

          {/* Export CSV */}
          <button
            type="button"
            onClick={handleExportReport}
            className="flex items-center gap-2 bg-primary-container hover:bg-secondary text-on-primary px-3.5 py-2 rounded-lg text-[13px] font-semibold shadow-sm transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Export CSV / Excel</span>
          </button>
        </div>
      </div>

      {/* Key Metric KPI Strip (4 Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-md">
        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between hover:-translate-y-0.5 transition-transform">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-[11px] uppercase tracking-wider font-semibold">
              Total Approaches
            </span>
            <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[18px]">outbox</span>
            </div>
          </div>
          <div className="my-space-xs flex items-baseline justify-between">
            <span className="font-display text-[32px] font-bold text-text-primary tabular-nums tracking-tight">
              {kpiApproaches.toLocaleString()}
            </span>
            <div className="flex items-center text-primary text-[13px] font-semibold tabular-nums">
              <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
              <span>+18.4%</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-space-xs">
            <span className="text-[12px] text-text-muted">First outreach logged</span>
            <div className="w-24 h-6">
              <svg className="w-full h-full text-primary" fill="none" viewBox="0 0 100 24">
                <path
                  d="M0 18 Q 15 15, 30 19 T 60 8 T 85 11 T 100 4"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
                <circle cx="100" cy="4" fill="currentColor" r="2.5" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between hover:-translate-y-0.5 transition-transform">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-[11px] uppercase tracking-wider font-semibold">
              Recorded Responses
            </span>
            <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[18px]">forum</span>
            </div>
          </div>
          <div className="my-space-xs flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[32px] font-bold text-text-primary tabular-nums tracking-tight">
                {kpiResponses.toLocaleString()}
              </span>
              <span className="font-display text-[18px] text-text-muted font-normal tabular-nums">
                (55.0%)
              </span>
            </div>
            <span className="text-[11px] text-primary font-semibold">High Conv</span>
          </div>
          <div className="flex items-center justify-between pt-space-xs">
            <div className="flex items-center gap-1 text-primary text-[12px]">
              <span className="material-symbols-outlined text-[16px]">trending_up</span>
              <span>+20 pt lead score driver</span>
            </div>
            <span className="text-[11px] text-text-muted tabular-nums">Sentiment +91%</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between hover:-translate-y-0.5 transition-transform">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-[11px] uppercase tracking-wider font-semibold">
              Demonstrations Completed
            </span>
            <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-[18px]">co_present</span>
            </div>
          </div>
          <div className="my-space-xs flex items-baseline justify-between">
            <span className="font-display text-[32px] font-bold text-text-primary tabular-nums tracking-tight">
              {kpiDemos.toLocaleString()}
            </span>
            <div className="text-right">
              <span className="text-[11px] text-text-muted block tabular-nums">
                {Math.round(kpiDemos * 0.87)} Sched · {kpiDemos} Done
              </span>
              <span className="text-[11px] text-primary font-semibold tabular-nums">
                114.6% Execution
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-space-xs">
            <span className="text-[12px] text-on-surface-variant">Zero demo clash record</span>
            <span className="text-[11px] text-primary font-semibold">SLA: Met</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between hover:-translate-y-0.5 transition-transform">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-[11px] uppercase tracking-wider font-semibold">
              Approach-to-Qualified Velocity
            </span>
            <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[18px]">speed</span>
            </div>
          </div>
          <div className="my-space-xs flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="font-display text-[32px] font-bold text-text-primary tabular-nums tracking-tight">
                  {kpiVelocity}
                </span>
                <span className="font-display text-[18px] text-text-muted font-normal">Days</span>
              </div>
              <span className="text-[12px] text-text-muted block mt-0.5">Manager Gate Cycle</span>
            </div>

            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-surface-container"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <path
                  className="text-primary-container"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray="72, 100"
                  strokeLinecap="round"
                  strokeWidth="3"
                />
              </svg>
              <span className="absolute text-[11px] font-bold text-text-primary tabular-nums">
                -4d
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-space-xs">
            <span className="text-[12px] text-primary font-semibold tabular-nums">
              {(19 - kpiVelocity).toFixed(1)} Days ahead of Target
            </span>
            <span className="text-[11px] text-text-muted tabular-nums">Target: 19d</span>
          </div>
        </div>
      </div>

      {/* Section 1: Multi-Touch Activity Trend */}
      <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
          <div>
            <div className="flex items-center gap-space-xs flex-wrap">
              <h2 className="font-display text-[18px] text-text-primary font-bold">
                Multi-Touch Activity Distribution &amp; Transition Dynamics
              </h2>
              <span className="text-[11px] text-text-muted">· FR-ANA-002</span>
            </div>
            <p className="text-[12px] text-text-muted mt-0.5">
              Aggregate cadence across {grouping === 'month' ? 'Sep – Dec 2026' : 'Weeks 46 – 49'}. Correlating channel touchpoints to milestone conversions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-space-md text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-primary" />
              <span className="text-text-muted tabular-nums">Calls (620)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-secondary-container" />
              <span className="text-text-muted tabular-nums">Emails (1,240)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-deal-closing" />
              <span className="text-text-muted tabular-nums">Product Demos (94)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-inverse-surface" />
              <span className="text-text-muted tabular-nums">Meetings (112)</span>
            </div>
          </div>
        </div>

        {/* Compliance Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-surface-container-low px-space-md py-2.5 rounded-lg text-text-muted text-[12px]">
          <div className="flex items-center gap-space-xs">
            <span className="material-symbols-outlined text-[18px] text-primary">security</span>
            <span className="font-semibold text-text-primary">Record Visibility Enforced:</span>
            <span>
              Data scope restricted to own and assigned team portfolios per FR-RPT-004 RBAC policy.
            </span>
          </div>
          <div className="flex items-center gap-space-xs">
            <span className="text-[11px] text-text-muted">Audit ID:</span>
            <code className="px-1.5 py-0.5 rounded bg-surface-container text-text-primary font-mono text-[11px]">
              AUD-2026-X8849
            </code>
          </div>
        </div>

        {/* Chart Display Area */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md pt-space-xs">
          {chartBuckets.map((bucket) => (
            <div
              key={bucket.label}
              className={`p-space-md rounded-xl flex flex-col justify-between ${
                bucket.highlight ? 'bg-primary/5' : 'bg-surface-container-low'
              }`}
            >
              <div className="flex items-center justify-between mb-space-sm">
                <span
                  className={`text-[13px] font-bold ${
                    bucket.highlight ? 'text-primary' : 'text-text-primary'
                  }`}
                >
                  {bucket.label}
                </span>
                <span
                  className={`text-[11px] tabular-nums ${
                    bucket.highlight ? 'text-primary font-semibold' : 'text-text-muted'
                  }`}
                >
                  {bucket.touches}
                </span>
              </div>

              <div className="h-44 flex items-end justify-around gap-2 px-2 pb-2 bg-surface-container-lowest rounded-lg">
                <div className="flex flex-col items-center gap-1 w-full max-w-[28px] h-full justify-end">
                  <div
                    className="w-full bg-primary rounded-t transition-all duration-300"
                    style={{ height: `${bucket.call}%` }}
                  />
                  <span className="text-[10px] text-text-muted">Call</span>
                </div>
                <div className="flex flex-col items-center gap-1 w-full max-w-[28px] h-full justify-end">
                  <div
                    className="w-full bg-secondary-container rounded-t transition-all duration-300"
                    style={{ height: `${bucket.mail}%` }}
                  />
                  <span className="text-[10px] text-text-muted">Mail</span>
                </div>
                <div className="flex flex-col items-center gap-1 w-full max-w-[28px] h-full justify-end">
                  <div
                    className="w-full bg-deal-closing rounded-t transition-all duration-300"
                    style={{ height: `${bucket.demo}%` }}
                  />
                  <span className="text-[10px] text-text-muted">Demo</span>
                </div>
                <div className="flex flex-col items-center gap-1 w-full max-w-[28px] h-full justify-end">
                  <div
                    className="w-full bg-inverse-surface rounded-t transition-all duration-300"
                    style={{ height: `${bucket.meet}%` }}
                  />
                  <span className="text-[10px] text-text-muted">Meet</span>
                </div>
              </div>

              <div className="mt-space-sm pt-space-xs flex items-center justify-between text-[12px] text-text-muted">
                <span className={bucket.highlight ? 'text-primary font-semibold' : ''}>
                  {bucket.footerLeft}
                </span>
                <span
                  className={`font-semibold tabular-nums ${
                    bucket.highlight ? 'text-primary font-bold' : 'text-text-primary'
                  }`}
                >
                  {bucket.footerRight}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Rep Performance & Quota Attainment Table */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-space-lg flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
          <div>
            <div className="flex items-center gap-space-xs flex-wrap">
              <h2 className="font-display text-[18px] text-text-primary font-bold">
                Representative Touchpoint Benchmarks &amp; Attainment
              </h2>
              <span className="text-[11px] text-text-muted">· FR-ANA-004 · FR-ANA-007</span>
            </div>
            <p className="text-[12px] text-text-muted mt-0.5">
              Live drill-down split{' '}
              <strong>
                {dimension === 'owner'
                  ? 'by Sales Representative'
                  : dimension === 'country'
                  ? 'by Territory / Country'
                  : 'by Lead Attribution Type'}
              </strong>
              . Verification of 24h activity-followup rule and quota conversion milestones.
            </p>
          </div>

          <div className="flex items-center gap-space-xs">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-text-muted">
                search
              </span>
              <input
                value={repSearch}
                onChange={(e) => setRepSearch(e.target.value)}
                className="bg-surface-container-low text-text-primary text-[12px] pl-8 pr-3 py-1.5 rounded-lg outline-none focus:bg-surface-container transition-colors w-52"
                placeholder="Filter rep, country, or role..."
                type="text"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px] border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-text-muted text-[11px] uppercase tracking-wider">
                <th className="py-3 px-space-md font-semibold">
                  {dimension === 'owner'
                    ? 'Sales Rep & Role'
                    : dimension === 'country'
                    ? 'Territory / Rep'
                    : 'Lead Attribution / Rep'}
                </th>
                <th className="py-3 px-space-md font-semibold text-right">Leads Worked</th>
                <th className="py-3 px-space-md font-semibold text-right">Approaches</th>
                <th className="py-3 px-space-md font-semibold text-right">Demos Done</th>
                <th className="py-3 px-space-md font-semibold text-right">Qualified</th>
                <th className="py-3 px-space-md font-semibold text-right">Opps Minted</th>
                <th className="py-3 px-space-md font-semibold text-right">Win Rate</th>
                <th className="py-3 px-space-md font-semibold text-center">Overdue Acts</th>
                <th className="py-3 px-space-md font-semibold">Attainment vs Quota</th>
                <th className="py-3 px-space-md font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {filteredReps.map((rep) => (
                <tr key={rep.id} className="hover:bg-canvas-slate transition-colors group">
                  <td className="py-3.5 px-space-md">
                    <div className="flex items-center gap-space-sm">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[13px] shrink-0 ${rep.avatarBg}`}
                      >
                        {rep.initials}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[13px] font-bold text-text-primary group-hover:text-primary transition-colors">
                          {dimension === 'country'
                            ? `${rep.country} · ${rep.name}`
                            : dimension === 'leadType'
                            ? `${rep.leadType} · ${rep.name}`
                            : rep.name}
                        </span>
                        <span className="text-[12px] text-text-muted">{rep.role}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-space-md text-right font-medium tabular-nums text-text-primary">
                    {rep.leadsWorked}
                  </td>
                  <td className="py-3.5 px-space-md text-right tabular-nums text-text-muted">
                    {rep.approaches}
                  </td>
                  <td className="py-3.5 px-space-md text-right tabular-nums font-semibold text-primary">
                    {rep.demosDone}
                  </td>
                  <td className="py-3.5 px-space-md text-right tabular-nums text-text-primary">
                    {rep.qualified}
                  </td>
                  <td className="py-3.5 px-space-md text-right tabular-nums font-bold text-text-primary">
                    {rep.oppsMinted}
                  </td>
                  <td className="py-3.5 px-space-md text-right tabular-nums font-bold text-primary">
                    {rep.winRate}
                  </td>
                  <td className="py-3.5 px-space-md text-center">
                    <span
                      className={`font-semibold tabular-nums ${
                        rep.overdueActs === 0
                          ? 'text-text-muted'
                          : rep.overdueActs === 1
                          ? 'text-tertiary'
                          : 'text-error'
                      }`}
                    >
                      {rep.overdueActs}
                    </span>
                  </td>
                  <td className="py-3.5 px-space-md">
                    <div className="w-44 flex flex-col gap-1">
                      <div className="flex justify-between text-[11px] tabular-nums">
                        <span className="font-semibold text-text-primary">
                          {rep.attainmentLabel}
                        </span>
                        <span
                          className={`font-bold ${
                            rep.attainmentPct >= 95 ? 'text-primary' : 'text-text-muted'
                          }`}
                        >
                          {rep.attainmentPct}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                        <div
                          className={`h-full ${rep.barColor} rounded-full`}
                          style={{ width: `${Math.min(100, rep.attainmentPct)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-space-md text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedRepTimeline(rep)}
                      className="inline-flex items-center gap-1 text-primary hover:text-secondary text-[12px] font-semibold transition-colors whitespace-nowrap"
                    >
                      <span>Timeline</span>
                      <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-space-lg py-3 bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-2 text-text-muted text-[11px]">
          <div className="flex items-center gap-space-xs">
            <span>Showing {filteredReps.length} of 12 Assigned Sales Representatives</span>
            <span>·</span>
            <span>Role filter: Strategic, Enterprise &amp; Inbound</span>
          </div>
        </div>
      </div>

      {/* Section 3: Activity Breakdown & Compliance Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-space-md pb-space-lg">
        {/* Card A */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-space-xs">
              <h3 className="font-display text-[18px] text-text-primary font-bold">
                Touchpoint Volume by Account Typology
              </h3>
              <span className="material-symbols-outlined text-text-muted text-[18px]">
                account_balance
              </span>
            </div>
            <p className="text-[12px] text-text-muted mb-space-md">
              Distribution of outreach across client tiers, normalized to FR-ANA-003 categorization.
            </p>
            <div className="flex flex-col gap-space-md">
              {[
                {
                  name: 'Tier 1: Financial Institutions',
                  count: '865 touchpoints',
                  pct: 42,
                  color: 'bg-primary',
                  pctColor: 'text-primary',
                },
                {
                  name: 'Tier 2: Commercial & Retail Banks',
                  count: '576 touchpoints',
                  pct: 28,
                  color: 'bg-secondary-container',
                  pctColor: 'text-primary',
                },
                {
                  name: 'Corporate Treasuries',
                  count: '371 touchpoints',
                  pct: 18,
                  color: 'bg-secondary-fixed-dim',
                  pctColor: 'text-text-primary',
                },
                {
                  name: 'Regulatory & Central Agencies',
                  count: '164 touchpoints',
                  pct: 8,
                  color: 'bg-deal-closing',
                  pctColor: 'text-tertiary',
                },
                {
                  name: 'Educational & Research',
                  count: '82 touchpoints',
                  pct: 4,
                  color: 'bg-outline-variant',
                  pctColor: 'text-text-muted',
                },
              ].map((cat) => (
                <div key={cat.name} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-text-primary font-semibold">{cat.name}</span>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="text-text-muted text-[12px]">{cat.count}</span>
                      <span className={`font-bold ${cat.pctColor}`}>{cat.pct}%</span>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-surface-container-low rounded-full overflow-hidden">
                    <div
                      className={`h-full ${cat.color} rounded-full`}
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-space-md pt-space-sm border-t border-surface-border flex items-center justify-between text-text-muted text-[11px]">
            <span>Target focus: 70% in FI &amp; Bank categories</span>
            <span className="text-primary font-bold flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              Target Achieved (70%)
            </span>
          </div>
        </div>

        {/* Card B */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-space-xs">
              <h3 className="font-display text-[18px] text-text-primary font-bold">
                Action Compliance &amp; Audit Trail Health
              </h3>
              <span className="text-[11px] text-primary font-semibold">SOC2 · BRD 7.12</span>
            </div>
            <p className="text-[12px] text-text-muted mb-space-md">
              Real-time governance diagnostics. Evaluates mandatory next actions and audit immutability.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm mb-space-md">
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-text-muted uppercase font-semibold">
                    Invoice Sequencing
                  </span>
                  <span className="material-symbols-outlined text-[18px] text-primary">
                    verified
                  </span>
                </div>
                <div className="mt-2">
                  <span className="font-display text-[24px] font-bold text-text-primary">
                    0 Gaps
                  </span>
                  <span className="block text-[12px] text-text-muted mt-0.5">
                    Sequential INV numbering 100% intact
                  </span>
                </div>
              </div>

              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-text-muted uppercase font-semibold">
                    First Action Mandate
                  </span>
                  <span className="material-symbols-outlined text-[18px] text-primary">
                    task_alt
                  </span>
                </div>
                <div className="mt-2">
                  <span className="font-display text-[24px] font-bold text-text-primary tabular-nums">
                    100%
                  </span>
                  <span className="block text-[12px] text-text-muted mt-0.5">
                    Every lead has assigned follow-up
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-low p-space-md rounded-lg flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[13px] font-bold text-text-primary">Overdue Task Ratio</span>
                <span className="text-[12px] text-text-muted">
                  Tasks pending beyond SLA &gt; 24 hrs
                </span>
              </div>
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="font-display text-[24px] font-bold text-tertiary">4.2%</span>
                <span className="text-[11px] text-text-muted">(Threshold &lt; 5.0%)</span>
              </div>
            </div>

            <div className="mt-space-md flex items-start gap-space-xs text-text-muted text-[12px]">
              <span className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5">
                policy
              </span>
              <span>
                All records timestamped with non-repudiation hashes. Last integrity scan completed at 06:00 UTC today with zero discrepancies reported.
              </span>
            </div>
          </div>

          <div className="mt-space-md pt-space-sm border-t border-surface-border flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={() => setRoute('audit-trail')}
              className="text-primary hover:underline font-semibold flex items-center gap-1"
            >
              <span>View Complete Immutable Governance Trail</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
            <span className="text-text-muted">Last Audit: 12m ago</span>
          </div>
        </div>
      </div>

      {/* Rep Timeline Modal */}
      {selectedRepTimeline && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-md p-space-lg flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-[18px] font-bold text-text-primary">
                  {selectedRepTimeline.name} — Activity Timeline
                </h3>
                <p className="text-[12px] text-text-muted">
                  {selectedRepTimeline.role} · {selectedRepTimeline.attainmentLabel} (
                  {selectedRepTimeline.attainmentPct}%)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRepTimeline(null)}
                className="p-1 text-text-muted hover:text-text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-2 text-[12px]">
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="font-bold text-text-primary">Executive Demo &amp; Follow-up</div>
                <div className="text-text-muted">
                  Completed {selectedRepTimeline.demosDone} demos with{' '}
                  {selectedRepTimeline.winRate} win rate across {selectedRepTimeline.leadsWorked}{' '}
                  leads.
                </div>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="font-bold text-text-primary">24h SLA Adherence</div>
                <div className="text-text-muted">
                  Active overdue items: {selectedRepTimeline.overdueActs}.
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedRepTimeline(null)}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
