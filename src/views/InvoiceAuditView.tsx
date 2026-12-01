import React, { useMemo, useState } from 'react';
import { useCrm } from '../context/CrmContext';

export const InvoiceAuditView: React.FC = () => {
  const {
    invoices,
    selectedInvoiceId,
    setSelectedInvoiceId,
    auditTrail,
    recordPayment,
    reversePayment,
    setSelectedOppId,
    setRoute,
    showToast,
  } = useCrm();

  const invoice = invoices.find((i) => i.id === selectedInvoiceId) || invoices[0];

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState('2026-12-06');
  const [payMethod, setPayMethod] = useState('Bank Wire (SWIFT/SEPA)');
  const [payRef, setPayRef] = useState('WIRE-88904');
  const [payBank, setPayBank] = useState('Deutsche Bank Frankfurt');

  const [reversalTargetId, setReversalTargetId] = useState<string | null>(null);
  const [reversalReason, setReversalReason] = useState('');
  const [reversalNotes, setReversalNotes] = useState('');

  const [showInvoicePdf, setShowInvoicePdf] = useState(false);

  const paidAmount = useMemo(
    () =>
      invoice.payments
        .filter((p) => p.status === 'Settled')
        .reduce((sum, p) => sum + p.amount, 0),
    [invoice.payments]
  );

  const balanceDue = Math.max(0, invoice.grossValue - paidAmount);
  const paidPct = Math.min(100, Math.round((paidAmount / invoice.grossValue) * 100));
  const ringCircumference = 2 * Math.PI * 14; // ~87.96
  const ringOffset = ringCircumference * (1 - paidPct / 100);

  const settledCount = invoice.payments.filter((p) => p.status === 'Settled').length;

  const invoiceAuditEvents = useMemo(
    () =>
      auditTrail.filter(
        (e) =>
          e.invoiceId === invoice.id ||
          (invoice.id === 'INV-2026-0104' && !e.invoiceId && e.category !== 'Directory')
      ),
    [auditTrail, invoice.id]
  );

  const openPaymentModal = () => {
    setPayAmount(balanceDue > 0 ? balanceDue.toFixed(2) : '0.00');
    setPayRef(`WIRE-${Math.floor(88900 + Math.random() * 99)}`);
    setShowPaymentModal(true);
  };

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(payAmount);
    if (!numeric || numeric <= 0) {
      showToast('Enter a valid positive payment amount.', 'warning');
      return;
    }
    if (numeric > balanceDue) {
      showToast(`Amount cannot exceed remaining balance ($${balanceDue.toLocaleString()}).`, 'warning');
      return;
    }
    recordPayment(invoice.id, {
      amount: numeric,
      date: payDate,
      method: payMethod,
      reference: payRef,
      remitterBank: payBank,
    });
    setShowPaymentModal(false);
  };

  const handleExecuteReversal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reversalTargetId) return;
    if (!reversalReason || !reversalNotes.trim()) {
      showToast('Please complete all mandatory reversal fields.', 'warning');
      return;
    }
    reversePayment(invoice.id, reversalTargetId, reversalReason, reversalNotes.trim());
    setReversalTargetId(null);
    setReversalReason('');
    setReversalNotes('');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Invoice Switcher Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted shrink-0 mr-1">
          Active Ledger Invoices ({invoices.length}):
        </span>
        {invoices.map((inv) => {
          const active = inv.id === invoice.id;
          return (
            <button
              key={inv.id}
              type="button"
              onClick={() => setSelectedInvoiceId(inv.id)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
                active
                  ? 'bg-primary-container text-on-primary shadow-sm'
                  : 'bg-surface-container-lowest text-text-primary hover:bg-surface-container'
              }`}
            >
              <span className="font-mono">{inv.id}</span>
              <span>· {inv.organisationName}</span>
            </button>
          );
        })}
      </div>

      {/* Top Breadcrumb & Status Ribbon */}
      <div className="flex flex-col gap-space-sm mb-space-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav className="flex items-center gap-space-xs text-[11px] font-semibold text-text-muted">
            <button
              type="button"
              onClick={() => setRoute('dashboard')}
              className="hover:text-primary transition-colors"
            >
              Finance &amp; Operations
            </button>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span>Orders &amp; Invoices</span>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="font-bold text-text-primary tracking-wide">{invoice.id}</span>
          </nav>
          <div className="text-[11px] text-on-surface-variant font-medium">
            Audit Protocol · Ledger Locked
          </div>
        </div>

        {/* Linked Entity Pipeline Banner */}
        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-wrap items-center justify-between gap-space-md">
          <div className="flex flex-wrap items-center gap-space-md">
            <div className="flex items-center gap-space-xs bg-surface-container-low px-space-sm py-1.5 rounded-lg">
              <span className="material-symbols-outlined text-primary text-[18px]">receipt</span>
              <span className="text-[11px] text-text-muted">Linked Sales Order:</span>
              <span className="text-[13px] text-primary font-semibold font-mono">
                {invoice.salesOrderId}
              </span>
            </div>

            <span className="text-surface-container-highest font-light hidden sm:inline">|</span>

            <div className="flex items-center gap-space-xs bg-surface-container-low px-space-sm py-1.5 rounded-lg">
              <span className="material-symbols-outlined text-primary text-[18px]">
                monetization_on
              </span>
              <span className="text-[11px] text-text-muted">Opportunity:</span>
              <button
                type="button"
                onClick={() => {
                  setSelectedOppId(invoice.opportunityId);
                  setRoute('opportunities');
                }}
                className="text-[13px] text-primary font-semibold hover:underline font-mono"
              >
                {invoice.opportunityId}
              </button>
              <span className="text-[11px] text-on-surface font-semibold tabular-nums">
                · Won ${invoice.grossValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <span className="text-surface-container-highest font-light hidden sm:inline">|</span>

            <div className="flex items-center gap-space-xs">
              <span className="text-[11px] text-text-muted">Status:</span>
              <span
                className={`text-[13px] font-bold tabular-nums ${
                  paidPct === 100
                    ? 'text-emerald-700'
                    : paidPct === 0
                    ? 'text-error'
                    : 'text-amber-900'
                }`}
              >
                {paidPct === 100
                  ? 'Paid in Full (100% Collected)'
                  : paidPct === 0
                  ? 'Unpaid (0% Collected)'
                  : `Part Paid (${paidPct}% Collected)`}
              </span>
            </div>
          </div>

          {/* Header Action Controls */}
          <div className="flex items-center gap-space-sm flex-wrap">
            <button
              type="button"
              onClick={() =>
                showToast(
                  `Billing statement for ${invoice.id} dispatched to ${invoice.organisationName}.`,
                  'success'
                )
              }
              className="px-space-md py-2 rounded-lg bg-surface-container-lowest text-text-primary hover:bg-surface-container-high transition-colors text-[13px] font-semibold flex items-center gap-space-xs shadow-sm whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">mail</span>
              Send Statement
            </button>

            <button
              type="button"
              onClick={() => setShowInvoicePdf(true)}
              className="px-space-md py-2 rounded-lg bg-surface-container-lowest text-text-primary hover:bg-surface-container-high transition-colors text-[13px] font-semibold flex items-center gap-space-xs shadow-sm whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">file_download</span>
              Download Official Invoice PDF
            </button>

            <button
              type="button"
              disabled={balanceDue <= 0}
              onClick={openPaymentModal}
              className="px-space-md py-2 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors text-[13px] font-semibold flex items-center gap-space-xs shadow-sm disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">add_card</span>
              Record Payment (Manager+)
            </button>
          </div>
        </div>
      </div>

      {/* Row 1: Triple Financial Metrics Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-space-lg">
        {/* Gross Contractual Value */}
        <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-space-xs mb-space-xs">
                <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                  Gross Contractual Value
                </span>
                <span
                  className="material-symbols-outlined text-[16px] text-primary"
                  title="Gap-free sequence verified according to compliance standard"
                >
                  verified
                </span>
              </div>
              <span className="font-display text-[32px] lg:text-[36px] text-text-primary tracking-tight font-extrabold tabular-nums">
                ${invoice.grossValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[11px] text-text-muted ml-1">USD</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[24px]">description</span>
            </div>
          </div>
          <div className="mt-space-md bg-surface-container-low/60 -mx-space-lg -mb-space-lg px-space-lg py-2 flex items-center justify-between text-[11px]">
            <span className="text-on-surface-variant flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-primary">lock</span>
              Gap-free sequence verified
            </span>
            <span className="text-text-muted">{invoice.series}</span>
          </div>
        </div>

        {/* Paid to Date (Earned Revenue) */}
        <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-space-xs mb-space-xs">
                <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                  Paid to Date (Earned Revenue)
                </span>
              </div>
              <span className="font-display text-[32px] lg:text-[36px] text-emerald-700 tracking-tight font-extrabold tabular-nums">
                ${paidAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[11px] text-text-muted ml-1">USD</span>
            </div>

            <div className="w-12 h-12 flex items-center justify-center relative shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle
                  className="text-surface-container-high"
                  cx="18"
                  cy="18"
                  fill="none"
                  r="14"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <circle
                  className="text-primary-container transition-all duration-300"
                  cx="18"
                  cy="18"
                  fill="none"
                  r="14"
                  stroke="currentColor"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                  strokeWidth="3"
                />
              </svg>
              <span className="absolute text-[11px] text-text-primary font-bold tabular-nums">
                {paidPct}%
              </span>
            </div>
          </div>
          <div className="mt-space-md bg-surface-container-low/60 -mx-space-lg -mb-space-lg px-space-lg py-2 flex items-center justify-between text-[11px]">
            <span className="text-emerald-800 font-medium flex items-center gap-1 tabular-nums">
              <span className="material-symbols-outlined text-[14px]">check_circle</span>
              {settledCount} {settledCount === 1 ? 'payment' : 'payments'} cleared into bank
            </span>
            <span className="text-text-muted">BR-PY-03 compliant</span>
          </div>
        </div>

        {/* Balance Due */}
        <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-space-xs mb-space-xs">
                <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                  Balance Due
                </span>
              </div>
              <span className="font-display text-[32px] lg:text-[36px] text-text-primary tracking-tight font-extrabold tabular-nums">
                ${balanceDue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[11px] text-text-muted ml-1">USD</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-text-muted">
              <span className="material-symbols-outlined text-[24px]">calendar_month</span>
            </div>
          </div>
          <div className="mt-space-md bg-surface-container-low/60 -mx-space-lg -mb-space-lg px-space-lg py-2 flex items-center justify-between text-[11px]">
            <span className="text-on-surface-variant font-medium flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-deal-closing">
                schedule
              </span>
              Due Date: {invoice.dueDate}
            </span>
            <span className="bg-surface-container px-2 py-0.5 rounded text-text-primary font-bold tabular-nums">
              {balanceDue === 0 ? 'Settled' : `${invoice.daysRemaining} Days Remaining`}
            </span>
          </div>
        </div>
      </div>

      {/* Row 2: Split 50% / 50% Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter items-start">
        {/* LEFT PANEL: Recorded Payments */}
        <div className="bg-surface-container-lowest rounded-xl shadow-sm flex flex-col overflow-hidden">
          <div className="px-space-lg py-space-md flex items-center justify-between bg-surface-container-lowest">
            <div className="flex items-center gap-space-sm">
              <div className="w-7 h-7 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">payments</span>
              </div>
              <div>
                <h2 className="font-display text-[18px] text-text-primary font-bold">
                  Recorded Payments
                </h2>
                <p className="text-[12px] text-text-muted">
                  Earned Revenue Recognition Sub-Ledger
                </p>
              </div>
            </div>
            <span className="text-[11px] text-text-muted font-medium tabular-nums">
              {invoice.payments.length} {invoice.payments.length === 1 ? 'Entry' : 'Entries'}
            </span>
          </div>

          {/* Regulatory Strip */}
          <div className="mx-space-lg my-space-sm p-space-sm bg-primary/5 rounded-lg flex items-start gap-space-sm">
            <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">
              policy
            </span>
            <div className="flex flex-col">
              <span className="text-[13px] text-primary font-bold">
                Statutory Revenue Recognition (BR-PY-03)
              </span>
              <span className="text-[12px] text-on-surface-variant">
                Earned Revenue is formally recognised and credited strictly on cleared payment arrival dates, independent of invoice creation timestamps.
              </span>
            </div>
          </div>

          {/* Payments List */}
          <div className="p-space-lg flex flex-col gap-space-md">
            {invoice.payments.map((pay) => (
              <div
                key={pay.id}
                className={`bg-surface-container-low rounded-xl p-space-md flex flex-col gap-space-sm transition-transform hover:-translate-y-0.5 duration-150 ${
                  pay.status === 'Reversed' ? 'opacity-65' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-space-sm">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        pay.status === 'Reversed'
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[22px]">
                        {pay.status === 'Reversed' ? 'undo' : 'account_balance'}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-space-xs flex-wrap">
                        <span className="text-[13px] text-text-primary font-bold tracking-tight">
                          {pay.label}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                            pay.status === 'Reversed'
                              ? 'bg-error-container text-on-error-container'
                              : 'bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          {pay.status}
                        </span>
                      </div>
                      <span className="text-[12px] text-text-muted">
                        Cleared {pay.clearedDate} · Reference:{' '}
                        <span className="font-mono text-text-primary font-semibold">
                          {pay.reference}
                        </span>
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`font-display text-[22px] font-bold tracking-tight tabular-nums ${
                        pay.status === 'Reversed'
                          ? 'text-error line-through'
                          : 'text-emerald-700'
                      }`}
                    >
                      ${pay.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="block text-[11px] text-text-muted">
                      {pay.status === 'Reversed' ? 'Reversed' : '100% Cleared'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-xs pt-space-xs text-text-muted text-[12px]">
                  <div className="bg-surface-container-lowest px-space-sm py-1.5 rounded-lg flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">
                      Account Credited
                    </span>
                    <span className="text-[11px] text-text-primary font-medium truncate">
                      {pay.accountCredited}
                    </span>
                  </div>
                  <div className="bg-surface-container-lowest px-space-sm py-1.5 rounded-lg flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">
                      Authorized By
                    </span>
                    <span className="text-[11px] text-text-primary font-medium truncate">
                      {pay.authorizedBy}
                    </span>
                  </div>
                  <div className="bg-surface-container-lowest px-space-sm py-1.5 rounded-lg flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">
                      Remitter Bank
                    </span>
                    <span className="text-[11px] text-text-primary font-medium truncate">
                      {pay.remitterBank}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-space-xs flex-wrap gap-2">
                  <div className="flex items-center gap-space-xs text-text-muted text-[11px]">
                    <span className="material-symbols-outlined text-[16px] text-emerald-600">
                      verified_user
                    </span>
                    <span>
                      {pay.status === 'Reversed'
                        ? `Reversal Reason: ${pay.reversalReason}`
                        : `Matched against Bank Feed batch ${pay.bankBatch}`}
                    </span>
                  </div>
                  {pay.status === 'Settled' && (
                    <button
                      type="button"
                      onClick={() => setReversalTargetId(pay.id)}
                      className="text-error hover:bg-error-container/30 px-space-sm py-1 rounded transition-colors text-[11px] font-semibold flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">undo</span>
                      Payment Reversal
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Subsequent Action Row */}
            <div className="bg-surface-container-lowest rounded-xl p-space-md flex flex-wrap items-center justify-between gap-3 border border-surface-border">
              <div className="flex items-center gap-space-sm">
                <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-text-muted">
                  <span className="material-symbols-outlined text-[18px]">
                    {balanceDue === 0 ? 'check_circle' : 'hourglass_top'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[13px] text-text-primary font-bold tabular-nums">
                    Outstanding Balance: $
                    {balanceDue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-[12px] text-text-muted">
                    {balanceDue === 0
                      ? 'Full contractual invoice value settled.'
                      : 'Awaiting subsequent tranche confirmation via Wire/ACH'}
                  </span>
                </div>
              </div>
              {balanceDue > 0 && (
                <button
                  type="button"
                  onClick={openPaymentModal}
                  className="px-space-md py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-text-primary transition-colors text-[13px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  Record Subsequent Payment
                </button>
              )}
            </div>

            {/* Collection Trajectory */}
            <div className="p-space-md bg-surface-container-low/70 rounded-xl flex flex-col gap-space-xs">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-text-muted">Collection Trajectory vs Due Date</span>
                <span className="text-primary font-bold tabular-nums">{paidPct}.0% Complete</span>
              </div>
              <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden flex">
                <div
                  className="h-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${paidPct}%` }}
                />
                <div
                  className="h-full bg-deal-closing/70 transition-all duration-300"
                  style={{ width: `${100 - paidPct}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] text-text-muted font-mono mt-1 tabular-nums">
                <span>RECOGNISED: ${Math.round(paidAmount / 1000)}K</span>
                <span>
                  TARGET: {invoice.dueDate.toUpperCase()} ($
                  {Math.round(invoice.grossValue / 1000)}K FULL SETTLEMENT)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: End-to-End Immutable Audit Trail */}
        <div className="bg-surface-container-lowest rounded-xl shadow-sm flex flex-col overflow-hidden">
          <div className="px-space-lg py-space-md flex items-center justify-between bg-surface-container-lowest">
            <div className="flex items-center gap-space-sm">
              <div className="w-7 h-7 rounded-lg bg-secondary text-on-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">history_edu</span>
              </div>
              <div>
                <h2 className="font-display text-[18px] text-text-primary font-bold">
                  Immutable Audit Trail
                </h2>
                <p className="text-[12px] text-text-muted">
                  From First Contact to Money Received (BRD-001 Complete Path)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container text-[11px] text-text-muted font-mono shrink-0">
              <span className="material-symbols-outlined text-[14px] text-emerald-600">
                verified
              </span>
              SHA-256 Validated
            </div>
          </div>

          <div className="p-space-lg relative">
            <div className="absolute left-9 top-8 bottom-8 w-0.5 bg-surface-container-highest" />
            <div className="flex flex-col gap-space-md relative">
              {invoiceAuditEvents.map((ev, idx) => (
                <div key={ev.id} className="flex items-start gap-space-md group">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 shadow-sm mt-0.5 ${
                      ev.badgeTone === 'error'
                        ? 'bg-error text-on-error'
                        : ev.badgeTone === 'emerald'
                        ? 'bg-emerald-600 text-on-primary'
                        : ev.badgeTone === 'amber'
                        ? 'bg-deal-closing text-text-primary'
                        : idx === 1
                        ? 'bg-primary-container text-on-primary'
                        : 'bg-surface-container-highest text-on-surface-variant'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {ev.category === 'Payment'
                        ? ev.badgeTone === 'error'
                          ? 'undo'
                          : 'payments'
                        : ev.category === 'Invoice'
                        ? 'receipt_long'
                        : ev.category === 'Order'
                        ? 'task_alt'
                        : ev.category === 'Quote'
                        ? 'send'
                        : 'flag'}
                    </span>
                  </div>

                  <div className="flex-1 bg-surface-container-low p-space-md rounded-xl transition-all group-hover:bg-surface-container">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-space-xs flex-wrap">
                        <span className="text-[13px] text-text-primary font-bold">{ev.title}</span>
                        {ev.badge && (
                          <span
                            className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                              ev.badgeTone === 'emerald'
                                ? 'bg-emerald-100 text-emerald-900'
                                : ev.badgeTone === 'amber'
                                ? 'bg-amber-100 text-amber-900'
                                : ev.badgeTone === 'error'
                                ? 'bg-error-container text-on-error-container'
                                : 'bg-surface-container text-on-surface'
                            }`}
                          >
                            {ev.badge}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-text-muted font-mono tabular-nums">
                        {ev.timestamp}
                      </span>
                    </div>
                    <p className="text-[12px] text-on-surface-variant leading-relaxed">
                      {ev.description}
                    </p>
                    <div className="mt-space-xs flex flex-wrap items-center gap-space-md text-[11px] text-text-muted">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">account_circle</span>
                        {ev.actor}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">dns</span>
                        {ev.nodeOrRef}
                      </span>
                      <span className="font-mono text-[10px] text-text-muted">
                        SHA: {ev.shaHash}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Record Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSubmitPayment}
            className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-space-md relative"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">add_card</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-display text-[18px] text-text-primary font-bold">
                    Record Subsequent Payment
                  </span>
                  <span className="text-[11px] text-text-muted">
                    Target: {invoice.id} · Manager Elevation Active
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-space-sm">
              <div>
                <label className="text-[11px] text-text-primary font-semibold block mb-1">
                  Payment Amount (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 font-mono text-text-muted">$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    max={balanceDue}
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-full pl-7 pr-4 py-2 bg-surface-container-low rounded-lg text-text-primary font-mono font-semibold focus:outline-none focus:bg-surface-container-lowest border border-surface-border"
                  />
                </div>
                <span className="text-[12px] text-text-muted mt-1 block tabular-nums">
                  Maximum remaining balance: $
                  {balanceDue.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                </span>
              </div>

              <div className="grid grid-cols-2 gap-space-sm">
                <div>
                  <label className="text-[11px] text-text-primary font-semibold block mb-1">
                    Payment Date
                  </label>
                  <input
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-text-primary text-[12px] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-text-primary font-semibold block mb-1">
                    Channel / Method
                  </label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-text-primary text-[12px] focus:outline-none"
                  >
                    <option>Bank Wire (SWIFT/SEPA)</option>
                    <option>ACH Corporate</option>
                    <option>Direct Debit</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-space-sm">
                <div>
                  <label className="text-[11px] text-text-primary font-semibold block mb-1">
                    Reference / Transaction ID
                  </label>
                  <input
                    type="text"
                    value={payRef}
                    onChange={(e) => setPayRef(e.target.value)}
                    placeholder="e.g. WIRE-88904"
                    className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-text-primary font-mono text-[12px] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-text-primary font-semibold block mb-1">
                    Remitter Bank
                  </label>
                  <input
                    type="text"
                    value={payBank}
                    onChange={(e) => setPayBank(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-text-primary text-[12px] focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-space-sm bg-surface-container-low rounded-lg flex items-start gap-space-xs text-[12px] text-text-muted">
                <span className="material-symbols-outlined text-[16px] text-primary shrink-0">
                  info
                </span>
                <span>
                  By submitting, Alex Morgan certifies that funds have verified settlement. Earned revenue will immediately recognize under standard BR-PY-03.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-space-sm mt-space-xs">
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="px-space-md py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary text-[13px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-space-md py-2 rounded-lg bg-primary-container text-on-primary hover:bg-primary text-[13px] font-semibold"
              >
                Post Cleared Payment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Payment Reversal Modal */}
      {reversalTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleExecuteReversal}
            className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-space-md relative"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <div className="w-8 h-8 rounded-lg bg-error-container text-on-error-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">warning</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-display text-[18px] text-text-primary font-bold">
                    Initiate Payment Reversal
                  </span>
                  <span className="text-[11px] text-error font-medium">
                    Requires statutory reason &amp; immutable audit memo
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReversalTargetId(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <p className="text-[12px] text-on-surface-variant">
              This operation decrements recognised earned revenue and appends a permanent compensating record to the immutable audit log.
            </p>

            <div>
              <label className="text-[11px] text-text-primary font-semibold block mb-1">
                Statutory Reason for Reversal <span className="text-error">*</span>
              </label>
              <select
                required
                value={reversalReason}
                onChange={(e) => setReversalReason(e.target.value)}
                className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-text-primary text-[12px]"
              >
                <option value="">Select mandatory regulatory reason...</option>
                <option value="Bank Recall / Remittance Error">Bank Recall / Remittance Error</option>
                <option value="Wrong Account / Ledger Mismatch">
                  Wrong Account / Ledger Mismatch
                </option>
                <option value="AML Compliance Hold">
                  Anti-Money Laundering (AML) Compliance Hold
                </option>
                <option value="Bounced Check or Dishonored Wire">
                  Bounced Check or Dishonored Wire
                </option>
              </select>
            </div>

            <div>
              <label className="text-[11px] text-text-primary font-semibold block mb-1">
                Executive Notes &amp; Ledger Audit Trail Memo <span className="text-error">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={reversalNotes}
                onChange={(e) => setReversalNotes(e.target.value)}
                placeholder="Provide detailed rationale for external accounting inspection..."
                className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-text-primary text-[12px]"
              />
            </div>

            <div className="flex items-center justify-end gap-space-sm">
              <button
                type="button"
                onClick={() => setReversalTargetId(null)}
                className="px-space-md py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary text-[13px] font-semibold"
              >
                Abort
              </button>
              <button
                type="submit"
                className="px-space-md py-2 rounded-lg bg-error text-on-error hover:opacity-90 text-[13px] font-semibold"
              >
                Confirm Reversal &amp; Log Audit
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Official Invoice PDF Modal */}
      {showInvoicePdf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-2xl w-full max-w-xl p-space-lg flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <div>
                <h3 className="font-display text-[20px] font-extrabold text-primary">
                  OFFICIAL TAX INVOICE — {invoice.id}
                </h3>
                <p className="text-[12px] text-text-muted font-mono">
                  {invoice.series} · Sales Order {invoice.salesOrderId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInvoicePdf(false)}
                className="p-1 text-text-muted hover:text-text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="bg-surface-container-low p-4 rounded-lg text-[12px] grid grid-cols-2 gap-3">
              <div>
                <div className="text-text-muted uppercase text-[10px] font-bold">Billed Entity</div>
                <div className="font-bold text-text-primary">{invoice.organisationName}</div>
                <div>Due Date: {invoice.dueDate}</div>
              </div>
              <div className="text-right font-mono">
                <div className="text-text-muted uppercase text-[10px] font-sans font-bold">
                  Ledger Totals
                </div>
                <div>Gross: ${invoice.grossValue.toLocaleString()}</div>
                <div className="text-emerald-700">Paid: ${paidAmount.toLocaleString()}</div>
                <div className="font-bold text-text-primary">
                  Balance: ${balanceDue.toLocaleString()}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowInvoicePdf(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">print</span>
                Print Official PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
