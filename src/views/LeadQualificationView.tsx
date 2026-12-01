import React, { useEffect, useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { SafeImage } from '../components/SafeImage';

export const LeadQualificationView: React.FC = () => {
  const {
    leads,
    selectedLeadId,
    setSelectedLeadId,
    logLeadActivity,
    qualifyLead,
    markLeadLost,
    completeLeadAction,
    reassignLead,
    setRoute,
    showToast,
  } = useCrm();

  const lead = leads.find((l) => l.id === selectedLeadId) || leads[0];

  const [notes, setNotes] = useState(lead.commercialStepNotes);
  const [notesError, setNotesError] = useState(false);

  // Modals
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [actTitle, setActTitle] = useState('');
  const [actDesc, setActDesc] = useState('');

  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailSubject, setEmailSubject] = useState(`Commercial Proposal & SLA — ${lead.title}`);
  const [emailBody, setEmailBody] = useState(
    `Hi ${lead.contactName.split(' ')[0]},\n\nFollowing our executive walk-through, please find the core licensing schedule and SLA documentation attached for your review.`
  );

  const [showReassignModal, setShowReassignModal] = useState(false);
  const [nextOwner, setNextOwner] = useState(lead.owner);

  const [showLostModal, setShowLostModal] = useState(false);
  const [lostReason, setLostReason] = useState('');

  useEffect(() => {
    setNotes(lead.commercialStepNotes);
    setNotesError(false);
    setNextOwner(lead.owner);
    setEmailSubject(`Commercial Proposal & SLA — ${lead.title}`);
  }, [lead.id, lead.commercialStepNotes, lead.owner, lead.title]);

  const circumference = 2 * Math.PI * 50; // ~314.159
  const dashOffset = circumference * (1 - lead.score / 100);

  const handleApprove = () => {
    if (!notes.trim()) {
      setNotesError(true);
      showToast('Agreed Next Commercial Step note is mandatory before qualification.', 'warning');
      return;
    }
    setNotesError(false);
    qualifyLead(lead.id, notes.trim());
  };

  const handleLogActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actTitle.trim() || !actDesc.trim()) return;
    logLeadActivity(lead.id, actTitle.trim(), actDesc.trim(), lead.owner);
    setShowActivityModal(false);
    setActTitle('');
    setActDesc('');
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailSubject.trim()) return;
    logLeadActivity(
      lead.id,
      `Email Sent: ${emailSubject}`,
      `Sent commercial correspondence to ${lead.contactEmail}.`,
      lead.owner
    );
    setShowEmailModal(false);
    showToast(`Email dispatched to ${lead.contactName} (${lead.contactEmail}).`, 'success');
  };

  const handleReassign = (e: React.FormEvent) => {
    e.preventDefault();
    reassignLead(lead.id, nextOwner);
    setShowReassignModal(false);
  };

  const handleMarkLost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lostReason.trim()) {
      showToast('Please select or enter a mandatory loss reason.', 'warning');
      return;
    }
    markLeadLost(lead.id, lostReason.trim());
    setShowLostModal(false);
    setLostReason('');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Compact Lead Switcher Bar */}
      <div className="flex flex-wrap items-center gap-2 mb-space-md">
        <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted shrink-0 mr-1">
          Active Leads ({leads.length}):
        </span>
        {leads.map((item) => {
          const isSelected = item.id === lead.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedLeadId(item.id)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
                isSelected
                  ? 'bg-primary-container text-on-primary shadow-sm'
                  : 'bg-surface-container-lowest text-text-primary hover:bg-surface-container'
              }`}
            >
              <span>{item.organisationName}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isSelected ? 'text-on-primary/90' : 'text-primary'
                }`}
              >
                {item.score}
              </span>
            </button>
          );
        })}
      </div>

      {/* Record Header & Context Banner */}
      <div className="w-full bg-surface-container-lowest rounded-xl shadow-sm p-space-lg mb-space-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-md">
          <div className="flex flex-col gap-space-xs min-w-0">
            <nav className="flex flex-wrap items-center gap-space-xs text-text-muted text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setRoute('dashboard')}
                className="hover:text-primary transition-colors"
              >
                Leads
              </button>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <button
                type="button"
                onClick={() => setRoute('directory')}
                className="text-on-surface-variant font-medium hover:text-primary"
              >
                {lead.organisationName}
              </button>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="text-primary font-semibold">{lead.title}</span>
            </nav>

            <div className="flex flex-wrap items-center gap-space-sm mt-1">
              <h1 className="font-display text-[26px] lg:text-[32px] leading-tight text-text-primary font-bold tracking-tight">
                {lead.title}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[12px] font-semibold ${
                  lead.stage === 'Qualified'
                    ? 'bg-emerald-50 text-emerald-800'
                    : lead.stage === 'Lost'
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-primary-fixed text-primary'
                }`}
              >
                {lead.stage}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-50 text-amber-900 text-[11px] font-semibold">
                <span className="material-symbols-outlined material-symbols-filled text-[14px] text-amber-600">
                  flag
                </span>
                {lead.priority}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-space-md mt-1 text-[12px] text-text-muted">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">account_circle</span>
                <span>
                  Owner: <strong className="text-text-primary font-medium">{lead.owner}</strong>
                </span>
              </div>
              <span aria-hidden="true">·</span>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">event</span>
                <span>Created: {lead.createdDate}</span>
              </div>
              <span aria-hidden="true">·</span>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">domain</span>
                <span>
                  Est. ARR:{' '}
                  <strong className="text-text-primary font-semibold tabular-nums font-mono">
                    ${lead.estArr.toLocaleString()}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Execution Actions */}
          <div className="flex items-center gap-space-sm self-start lg:self-center flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => setShowActivityModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary text-[13px] font-semibold transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">add_task</span>
              Log Activity
            </button>
            <button
              type="button"
              onClick={() => setShowEmailModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary text-[13px] font-semibold transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">mail</span>
              Send Email
            </button>
            <button
              type="button"
              onClick={() => setShowReassignModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary text-[13px] font-semibold transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">swap_horiz</span>
              Reassign
            </button>
          </div>
        </div>
      </div>

      {/* 3-Column Desktop Workspace (Responsive 1-col -> 2-col -> 3-col, aligned top to bottom) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,1fr)] gap-space-lg items-stretch">
        {/* LEFT COLUMN: Organisation & Contact Dossier */}
        <div className="min-w-0 flex flex-col gap-space-lg h-full">
          {/* Account Profile Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center justify-between gap-2 px-space-lg py-space-sm bg-surface-container-low border-b border-surface-border/50">
              <div className="flex items-center gap-space-xs min-w-0">
                <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                  corporate_fare
                </span>
                <span className="text-[12px] uppercase tracking-wider text-text-muted font-bold truncate">
                  Account Profile
                </span>
              </div>
              <span className="text-[11px] font-semibold text-on-surface-variant px-2 py-0.5 rounded bg-surface-container shrink-0">
                {lead.tierLabel}
              </span>
            </div>

            <div className="p-space-lg flex flex-col gap-space-md">
              <div className="flex items-start gap-space-md">
                <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center shrink-0 text-primary font-display text-[20px] font-bold">
                  {lead.organisationInitials}
                </div>
                <div className="flex flex-col min-w-0">
                  <h2 className="font-display text-[17px] font-bold text-text-primary truncate">
                    {lead.organisationName}
                  </h2>
                  <span className="text-[12px] text-text-muted">{lead.industry}</span>
                </div>
              </div>

              <div className="flex flex-col gap-space-sm text-[12px]">
                <div className="flex justify-between items-center gap-3 py-1.5 border-b border-surface-border/40">
                  <span className="text-text-muted shrink-0">Global Footprint</span>
                  <span className="font-medium text-text-primary text-right truncate min-w-0">
                    {lead.footprint}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-3 py-1.5 border-b border-surface-border/40">
                  <span className="text-text-muted shrink-0">Headcount</span>
                  <span className="font-medium text-text-primary tabular-nums text-right truncate min-w-0">
                    {lead.headcount}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-3 py-1.5 border-b border-surface-border/40">
                  <span className="text-text-muted shrink-0">Annual Revenue</span>
                  <span className="font-medium text-text-primary tabular-nums text-right truncate min-w-0">
                    {lead.annualRevenue}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-3 py-1.5">
                  <span className="text-text-muted shrink-0">Digital HQ</span>
                  <button
                    type="button"
                    onClick={() => setRoute('directory')}
                    className="text-primary hover:underline flex items-center gap-1 font-medium min-w-0 truncate"
                  >
                    <span className="truncate">{lead.website}</span>
                    <span className="material-symbols-outlined text-[14px] shrink-0">
                      open_in_new
                    </span>
                  </button>
                </div>
              </div>

              <div className="p-space-sm rounded-lg bg-surface-container-low flex items-center gap-space-sm">
                <SafeImage
                  src={lead.hqImage}
                  alt={`${lead.organisationName} Headquarters`}
                  fallbackText={lead.organisationInitials}
                  className="w-10 h-10 rounded object-cover shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] text-text-muted uppercase font-semibold">
                    Entity Legal Status
                  </span>
                  <span className="text-[12px] text-text-primary font-medium truncate">
                    {lead.legalEntity}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Contact Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-2 px-space-lg py-space-sm bg-surface-container-low border-b border-surface-border/50">
              <div className="flex items-center gap-space-xs min-w-0">
                <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                  badge
                </span>
                <span className="text-[12px] uppercase tracking-wider text-text-muted font-bold truncate">
                  Key Stakeholder
                </span>
              </div>
              <span className="text-[11px] text-primary bg-primary-fixed px-2 py-0.5 rounded font-semibold shrink-0">
                Primary Buyer
              </span>
            </div>

            <div className="p-space-lg flex-1 flex flex-col gap-space-md">
              <div className="flex items-start gap-space-md">
                <SafeImage
                  src={lead.contactAvatar}
                  alt={lead.contactName}
                  fallbackText={lead.contactName
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)}
                  className="w-12 h-12 rounded-full object-cover shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-[17px] font-bold text-text-primary truncate">
                      {lead.contactName}
                    </span>
                    <span
                      className="material-symbols-outlined text-primary text-[18px] shrink-0"
                      title="Identity Verified"
                    >
                      verified
                    </span>
                  </div>
                  <span className="text-[12px] text-text-muted">{lead.contactTitle}</span>
                </div>
              </div>

              <div className="flex flex-col gap-space-sm text-[12px]">
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-surface-container-low">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="material-symbols-outlined text-text-muted text-[18px] shrink-0">
                      alternate_email
                    </span>
                    <span className="truncate font-medium text-text-primary">
                      {lead.contactEmail}
                    </span>
                  </div>
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded uppercase font-semibold shrink-0">
                    Verified
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-surface-container-low">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="material-symbols-outlined text-text-muted text-[18px] shrink-0">
                      call
                    </span>
                    <span className="truncate font-medium text-text-primary tabular-nums">
                      {lead.contactPhone}
                    </span>
                  </div>
                  <span className="text-[11px] text-text-muted shrink-0">{lead.contactExt}</span>
                </div>

                <div className="p-3 rounded-lg bg-surface-container-low flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-text-muted flex items-center gap-1 font-semibold">
                      <span className="material-symbols-outlined text-[14px] text-primary shrink-0">
                        security
                      </span>
                      Consent &amp; Privacy Status
                    </span>
                    <span className="text-emerald-700 font-semibold shrink-0">
                      {lead.consentStatus}
                    </span>
                  </div>
                  <span className="text-text-muted text-[11px] leading-relaxed">
                    {lead.consentNote}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-auto bg-surface-container-low border-t border-surface-border/50 px-space-lg py-space-md flex items-center justify-between gap-3 text-[12px]">
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] text-text-muted uppercase font-semibold">
                  Preferred Comm
                </span>
                <span className="font-medium text-text-primary truncate">{lead.preferredComm}</span>
              </div>
              <div className="flex flex-col text-right min-w-0">
                <span className="text-[10px] text-text-muted uppercase font-semibold">
                  Inbound Attribution
                </span>
                <span className="font-medium text-text-primary truncate">{lead.attribution}</span>
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: Explainable Lead Score & Signals */}
        <div className="min-w-0 md:col-span-2 md:order-3 xl:order-none xl:col-span-1 flex flex-col gap-space-lg h-full">
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg">
            <div className="flex items-center justify-between gap-2 mb-space-md">
              <div className="flex items-center gap-space-xs min-w-0">
                <span className="material-symbols-outlined text-primary text-[22px] shrink-0">
                  analytics
                </span>
                <span className="text-[12px] uppercase tracking-wider text-text-muted font-bold truncate">
                  Predictive Scoring Model
                </span>
              </div>
              <span className="text-[11px] text-text-muted font-mono shrink-0">Real-time</span>
            </div>

            {/* Big Radial Donut */}
            <div className="@container">
              <div className="flex flex-col @[340px]:flex-row items-center gap-space-md p-space-md bg-surface-container-low rounded-xl">
                <div className="relative w-32 h-32 @[380px]:w-36 @[380px]:h-36 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                    <circle
                      className="text-surface-container-highest stroke-current"
                      cx="60"
                      cy="60"
                      fill="none"
                      r="50"
                      strokeWidth="12"
                    />
                    <circle
                      className="text-primary stroke-current transition-all duration-500"
                      cx="60"
                      cy="60"
                      fill="none"
                      r="50"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      strokeLinecap="round"
                      strokeWidth="12"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-display text-[36px] @[380px]:text-[38px] font-bold text-text-primary leading-none tabular-nums">
                      {lead.score}
                    </span>
                    <span className="text-[11px] text-text-muted uppercase mt-0.5 tracking-wider font-semibold">
                      / 100
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-space-xs min-w-0 text-center @[340px]:text-left">
                  <div className="inline-flex items-center justify-center @[340px]:justify-start gap-1.5 text-amber-900 font-bold text-[12px]">
                    <span className="material-symbols-outlined text-[16px] text-amber-600">
                      local_fire_department
                    </span>
                    <span>HOT PROSPECT</span>
                  </div>
                  <h3 className="font-display text-[18px] font-bold text-text-primary leading-tight">
                    High Conversion Velocity
                  </h3>
                  <p className="text-[12px] text-text-muted leading-relaxed">
                    Model projects an <strong>{lead.winLikelihood}% win likelihood</strong> if
                    formal proposal lands within the next 48 hours. Stage adherence is verified.
                  </p>
                </div>
              </div>
            </div>

            {/* Weighted Factors */}
            <div className="mt-space-lg flex flex-col gap-space-xs">
              <span className="text-[12px] uppercase tracking-wider text-text-muted font-bold mb-space-xs block">
                Explainability &amp; Weighted Factors
              </span>
              {lead.scoreFactors.map((factor) => (
                <div
                  key={factor.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors ${
                    factor.points === 0 ? 'opacity-75' : ''
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-7 h-7 rounded flex items-center justify-center shrink-0 mt-0.5 ${
                        factor.points > 0 ? 'bg-primary-fixed' : 'bg-surface-container-highest'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[18px] ${
                          factor.points > 0 ? 'text-primary' : 'text-text-muted'
                        }`}
                      >
                        {factor.icon}
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] text-text-primary font-semibold">
                        {factor.title}
                      </span>
                      <span className="text-[12px] text-text-muted">{factor.description}</span>
                    </div>
                  </div>
                  <span
                    className={`font-display text-[17px] font-bold tabular-nums shrink-0 ml-2 ${
                      factor.points > 0 ? 'text-primary' : 'text-text-muted'
                    }`}
                  >
                    {factor.points > 0 ? `+${factor.points}` : '-0'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Mandatory First Next Action Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-space-sm">
              <div className="flex items-center gap-space-xs min-w-0">
                <span className="material-symbols-outlined text-amber-600 text-[20px] shrink-0">
                  notification_important
                </span>
                <span className="text-[12px] uppercase tracking-wider text-text-muted font-bold truncate">
                  Mandatory First Next Action
                </span>
              </div>
              <span className="text-[11px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded shrink-0">
                BRD Strict Rule
              </span>
            </div>

            <div className="p-space-md rounded-lg bg-surface-container-low flex-1 flex flex-col justify-between gap-space-xs">
              <div>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className={`font-display text-[16px] font-bold text-text-primary ${
                      lead.mandatoryNextAction.completed ? 'line-through opacity-60' : ''
                    }`}
                  >
                    {lead.mandatoryNextAction.title}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12px] text-amber-700 font-semibold shrink-0">
                    <span className="material-symbols-outlined text-[16px]">schedule</span>
                    {lead.mandatoryNextAction.dueLabel}
                  </span>
                </div>
                <p className="text-[12px] text-text-muted mt-1.5 leading-relaxed">
                  {lead.mandatoryNextAction.description}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 mt-space-sm pt-space-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-on-primary text-[10px] font-bold shrink-0">
                    {lead.mandatoryNextAction.assigneeInitials}
                  </div>
                  <span className="text-[12px] text-text-muted truncate">
                    Assigned to {lead.mandatoryNextAction.assignee}
                  </span>
                </div>
                {lead.mandatoryNextAction.completed ? (
                  <span className="text-emerald-700 text-[12px] font-bold flex items-center gap-1 shrink-0">
                    <span className="material-symbols-outlined text-[16px]">check_circle</span>
                    Completed
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => completeLeadAction(lead.id)}
                    className="text-primary hover:underline text-[13px] font-semibold flex items-center gap-1 shrink-0"
                  >
                    Mark Complete <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Manager Approval Gate & Timeline */}
        <div className="min-w-0 md:order-2 xl:order-none flex flex-col gap-space-lg h-full">
          {/* Qualification Gate Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center justify-between gap-2 px-space-lg py-space-sm bg-surface-container-low border-b border-surface-border/50">
              <div className="flex items-center gap-space-xs min-w-0">
                <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                  gavel
                </span>
                <span className="text-[12px] uppercase tracking-wider text-text-muted font-bold truncate">
                  Qualification Gate
                </span>
              </div>
              <span className="text-[11px] text-primary bg-primary-fixed px-2 py-0.5 rounded font-bold flex items-center gap-1 shrink-0">
                <span className="material-symbols-outlined text-[14px]">shield_person</span>
                Manager+
              </span>
            </div>

            <div className="p-space-lg flex flex-col gap-space-md">
              <div className="flex items-center justify-between gap-2 p-space-sm rounded-lg bg-surface-container-low">
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] text-text-muted uppercase font-semibold">
                    Stage Status
                  </span>
                  <span className="text-[13px] text-text-primary font-bold truncate">
                    {lead.stage === 'Qualified'
                      ? 'Qualified & Linked'
                      : lead.stage === 'Lost'
                      ? 'Closed Lost'
                      : 'Ready for Qualification'}
                  </span>
                </div>
                <span
                  className={`w-3 h-3 rounded-full shrink-0 ${
                    lead.stage === 'Lost' ? 'bg-error' : 'bg-emerald-500'
                  }`}
                />
              </div>

              <div className="flex flex-col gap-space-xs">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="commercial-step-notes"
                    className="text-[13px] text-text-primary font-semibold flex items-center gap-1"
                  >
                    Agreed Next Commercial Step <span className="text-error font-bold">*</span>
                  </label>
                  <span className="text-[11px] text-text-muted shrink-0">Mandatory</span>
                </div>
                <textarea
                  id="commercial-step-notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    if (e.target.value.trim()) setNotesError(false);
                  }}
                  placeholder="Document commercial consensus, license assumptions, and expected commitment timeline..."
                  className={`w-full p-space-sm rounded-lg bg-surface-container-lowest text-text-primary text-[12px] shadow-sm focus:outline-none focus:ring-2 transition-all leading-relaxed border ${
                    notesError
                      ? 'border-error ring-2 ring-error/30'
                      : 'border-surface-border focus:ring-primary'
                  }`}
                />
                <span className="text-[11px] text-text-muted flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-emerald-600 shrink-0">
                    check
                  </span>
                  Criterion satisfied for stage elevation
                </span>
              </div>

              <div className="flex flex-col gap-space-sm mt-space-xs">
                {lead.stage === 'Qualified' ? (
                  <button
                    type="button"
                    onClick={() => setRoute('opportunities')}
                    className="w-full py-3 px-space-md rounded-lg bg-emerald-600 hover:bg-emerald-700 text-on-primary text-[13px] font-bold tracking-wide shadow-sm flex items-center justify-center gap-2 transition-all"
                  >
                    <span className="material-symbols-outlined text-[20px]">check_circle</span>
                    Qualified · Open Quote Workspace
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleApprove}
                    disabled={lead.stage === 'Lost'}
                    className="w-full py-3 px-space-md rounded-lg bg-primary hover:bg-[#1E40AF] text-on-primary text-[13px] font-bold tracking-wide shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[20px]">verified</span>
                    Approve &amp; Mark Qualified
                  </button>
                )}

                <button
                  type="button"
                  disabled={lead.stage === 'Lost'}
                  onClick={() => setShowLostModal(true)}
                  className="w-full py-2.5 px-space-md rounded-lg bg-surface-container hover:bg-error-container hover:text-on-error-container text-on-surface-variant text-[13px] font-medium transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]">cancel</span>
                  Mark as Lost (Reason Required)
                </button>
              </div>
            </div>
          </div>

          {/* Activity Timeline Summary Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-2 pb-space-sm mb-space-md border-b border-surface-border/40">
              <div className="flex items-center gap-space-xs min-w-0">
                <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                  history
                </span>
                <span className="text-[12px] uppercase tracking-wider text-text-muted font-bold truncate">
                  Activity Timeline
                </span>
              </div>
              <span className="text-[11px] text-text-muted tabular-nums shrink-0">
                {lead.activities.length} Touchpoints
              </span>
            </div>

            <div className="relative pl-6 flex flex-col gap-space-md">
              <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-surface-container-highest" />
              {lead.activities.map((act, idx) => (
                <div key={act.id} className="relative flex flex-col gap-1">
                  <div
                    className={`absolute -left-6 top-1 w-3 h-3 rounded-full ring-4 ring-surface-container-lowest ${
                      idx === 0
                        ? 'bg-primary'
                        : act.tone === 'secondary'
                        ? 'bg-secondary'
                        : act.tone === 'amber'
                        ? 'bg-deal-closing'
                        : 'bg-outline-variant'
                    }`}
                  />
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[13px] text-text-primary font-bold leading-snug">
                      {act.title}
                    </span>
                    <span className="text-[11px] text-text-muted tabular-nums shrink-0">
                      {act.timestamp}
                    </span>
                  </div>
                  <p className="text-[12px] text-text-muted leading-snug">{act.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Log Activity Modal */}
      {showActivityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleLogActivity}
            className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-md p-space-lg flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[18px] font-bold text-text-primary">
                Log Touchpoint Activity
              </h3>
              <button
                type="button"
                onClick={() => setShowActivityModal(false)}
                className="p-1 text-text-muted hover:text-text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div>
              <label className="text-[12px] font-semibold text-text-primary block mb-1">
                Activity Title *
              </label>
              <input
                required
                value={actTitle}
                onChange={(e) => setActTitle(e.target.value)}
                placeholder="e.g. Legal SLA Review Call"
                className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
              />
            </div>
            <div>
              <label className="text-[12px] font-semibold text-text-primary block mb-1">
                Summary Notes *
              </label>
              <textarea
                required
                rows={3}
                value={actDesc}
                onChange={(e) => setActDesc(e.target.value)}
                placeholder="Key outcomes and stakeholder alignment..."
                className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowActivityModal(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold"
              >
                Save Activity
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Send Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSendEmail}
            className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[18px] font-bold text-text-primary">
                Send Email to {lead.contactName}
              </h3>
              <button
                type="button"
                onClick={() => setShowEmailModal(false)}
                className="p-1 text-text-muted hover:text-text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="text-[12px] text-text-muted bg-surface-container-low px-3 py-2 rounded-lg">
              To: <strong className="text-text-primary">{lead.contactEmail}</strong> (Consent:{' '}
              {lead.consentStatus})
            </div>
            <div>
              <label className="text-[12px] font-semibold text-text-primary block mb-1">
                Subject
              </label>
              <input
                required
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
              />
            </div>
            <div>
              <label className="text-[12px] font-semibold text-text-primary block mb-1">
                Message
              </label>
              <textarea
                rows={4}
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowEmailModal(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold"
              >
                Send &amp; Log
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reassign Modal */}
      {showReassignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleReassign}
            className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-sm p-space-lg flex flex-col gap-4"
          >
            <h3 className="font-display text-[18px] font-bold text-text-primary">
              Reassign Lead Owner
            </h3>
            <select
              value={nextOwner}
              onChange={(e) => setNextOwner(e.target.value)}
              className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
            >
              <option>Alex Morgan</option>
              <option>Sarah Jenkins</option>
              <option>David Ramos</option>
              <option>Marcus Vance</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowReassignModal(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold"
              >
                Confirm Transfer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mark as Lost Modal */}
      {showLostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleMarkLost}
            className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-md p-space-lg flex flex-col gap-4"
          >
            <h3 className="font-display text-[18px] font-bold text-error">
              Mark Lead as Lost (Reason Required)
            </h3>
            <select
              required
              value={lostReason}
              onChange={(e) => setLostReason(e.target.value)}
              className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
            >
              <option value="">Select statutory loss reason...</option>
              <option value="Budget Frozen / Timing Deferred">Budget Frozen / Timing Deferred</option>
              <option value="Competitor Selected on Price">Competitor Selected on Price</option>
              <option value="Technical Compliance Mismatch">Technical Compliance Mismatch</option>
              <option value="Unresponsive Stakeholder (> 30d)">Unresponsive Stakeholder (&gt; 30d)</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowLostModal(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-error text-on-error text-[13px] font-semibold"
              >
                Confirm Lost
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
