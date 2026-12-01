import React, { useMemo, useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { SafeImage } from '../components/SafeImage';
import { downloadCsv } from '../utils/exportCsv';
import { OppStage, QuoteLineItem } from '../types/crm';

export const OpportunityQuoteView: React.FC = () => {
  const {
    opportunities,
    selectedOppId,
    setSelectedOppId,
    updateOppStage,
    reviseQuoteItems,
    createSalesOrder,
    setSelectedInvoiceId,
    setRoute,
    showToast,
  } = useCrm();

  const opp = opportunities.find((o) => o.id === selectedOppId) || opportunities[0];

  const [showPdfModal, setShowPdfModal] = useState(false);
  const [showWebhookModal, setShowWebhookModal] = useState(false);
  const [showReviseModal, setShowReviseModal] = useState(false);
  const [draftItems, setDraftItems] = useState<QuoteLineItem[]>(opp.quote.lineItems);

  const subtotal = useMemo(
    () =>
      opp.quote.lineItems.reduce(
        (sum, item) => sum + item.qty * item.unitPrice * (1 - item.discountPct / 100),
        0
      ),
    [opp.quote.lineItems]
  );

  const weightedArr = Math.round((subtotal * opp.winRatePct) / 100);

  const stageProgressWidth =
    opp.stage === 'Discovery'
      ? '18%'
      : opp.stage === 'Proposal'
      ? '45%'
      : opp.stage === 'Negotiation'
      ? '66%'
      : '92%';

  const openReviseModal = () => {
    setDraftItems(opp.quote.lineItems.map((li) => ({ ...li })));
    setShowReviseModal(true);
  };

  const handleSaveDraft = (lockAndSend: boolean) => {
    reviseQuoteItems(opp.id, draftItems, lockAndSend);
    setShowReviseModal(false);
  };

  const handleDownloadSummary = () => {
    downloadCsv(
      `${opp.id}-executive-summary.csv`,
      ['SKU', 'Line Item', 'Unit', 'Qty', 'Unit Price', 'Discount %', 'Net Total'],
      [
        ...opp.quote.lineItems.map((li) => [
          li.sku,
          li.name,
          li.unit,
          li.qty,
          `$${li.unitPrice.toFixed(2)}`,
          `${li.discountPct}%`,
          `$${(li.qty * li.unitPrice * (1 - li.discountPct / 100)).toFixed(2)}`,
        ]),
        ['', 'Grand Total', '', '', '', '', `$${subtotal.toFixed(2)}`],
      ]
    );
    showToast(`Downloaded Executive Summary CSV for ${opp.quote.id}.`, 'success');
  };

  const stages: { key: OppStage; label: string; sub: string }[] = [
    { key: 'Discovery', label: 'Discovery', sub: opp.stageDates.discovery },
    { key: 'Proposal', label: 'Proposal', sub: opp.stageDates.proposal },
    { key: 'Negotiation', label: 'Negotiation', sub: opp.stageDates.negotiation },
    { key: 'Won', label: 'Won', sub: opp.stageDates.won },
  ];

  const stageIndex = stages.findIndex((s) => s.key === opp.stage);

  return (
    <div className="flex flex-col w-full pb-space-xl">
      {/* Opportunity Switcher Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted shrink-0 mr-1">
          Opportunities ({opportunities.length}):
        </span>
        {opportunities.map((o) => {
          const active = o.id === opp.id;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => setSelectedOppId(o.id)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
                active
                  ? 'bg-primary-container text-on-primary shadow-sm'
                  : 'bg-surface-container-lowest text-text-primary hover:bg-surface-container'
              }`}
            >
              <span className="font-mono">{o.id}</span>
              <span>· {o.organisationName}</span>
            </button>
          );
        })}
      </div>

      {/* Top Hero Header */}
      <div className="flex flex-col gap-space-md mb-space-lg">
        <div className="flex flex-wrap items-center justify-between gap-space-md">
          <div className="flex flex-col">
            <div className="flex items-center gap-space-xs text-text-muted text-[11px] font-semibold uppercase tracking-wider mb-1">
              <button
                type="button"
                onClick={() => setRoute('dashboard')}
                className="hover:text-primary transition-colors"
              >
                Opportunities
              </button>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="font-medium text-on-surface">{opp.id}</span>
            </div>
            <div className="flex items-baseline gap-space-md flex-wrap">
              <h1 className="font-display text-[28px] lg:text-[32px] leading-tight font-bold text-text-primary tracking-tight">
                {opp.title}
              </h1>
              <span className="text-[11px] text-primary font-bold tracking-wide uppercase">
                {opp.tierBadge}
              </span>
            </div>
          </div>

          {/* Action Cluster */}
          <div className="flex items-center gap-space-sm flex-wrap">
            <button
              type="button"
              onClick={() => setShowPdfModal(true)}
              className="flex items-center gap-1.5 px-space-md py-2 rounded-lg bg-surface-container-lowest text-text-primary text-[13px] font-semibold shadow-sm hover:bg-surface-container transition-all active:scale-95 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px] text-text-muted">
                picture_as_pdf
              </span>
              Preview Branded PDF
            </button>

            {opp.stage === 'Won' && opp.salesOrderId ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedInvoiceId('INV-2026-0104');
                  setRoute('orders');
                }}
                className="flex items-center gap-1.5 px-space-md py-2 rounded-lg bg-emerald-600 text-on-primary text-[13px] font-semibold shadow-md hover:bg-emerald-700 transition-all whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                View Order {opp.salesOrderId}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => createSalesOrder(opp.id)}
                className="flex items-center gap-1.5 px-space-md py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold shadow-md hover:bg-primary transition-all active:scale-95 whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">verified</span>
                Create Sales Order
              </button>
            )}
          </div>
        </div>

        {/* Deal Key Metrics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-space-md p-space-md rounded-xl bg-surface-container-lowest shadow-sm">
          <div className="flex flex-col pl-space-xs">
            <span className="text-[11px] text-text-muted uppercase tracking-wider font-semibold">
              Deal Value
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="font-display text-[32px] lg:text-[36px] leading-tight font-bold text-text-primary tabular-nums">
                ${subtotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </span>
              <span className="text-[11px] text-text-muted font-medium">.00 USD</span>
            </div>
          </div>

          <div className="flex flex-col">
            <span className="text-[11px] text-text-muted uppercase tracking-wider font-semibold">
              Stage &amp; Win Rate
            </span>
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-deal-closing/20 text-on-surface text-[13px] font-bold tabular-nums">
                {opp.stage} ({opp.winRatePct}%)
              </span>
            </div>
          </div>

          <div className="flex flex-col">
            <span className="text-[11px] text-text-muted uppercase tracking-wider font-semibold">
              Forecast Category
            </span>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="material-symbols-outlined material-symbols-filled text-primary text-[18px]">
                target
              </span>
              <span className="font-display text-[18px] font-semibold text-text-primary">
                {opp.forecastCategory}
              </span>
            </div>
          </div>

          <div className="flex flex-col">
            <span className="text-[11px] text-text-muted uppercase tracking-wider font-semibold">
              Deal Owner
            </span>
            <div className="flex items-center gap-2 mt-1.5">
              <div className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center text-[11px] font-bold">
                {opp.ownerInitials}
              </div>
              <span className="text-[13px] text-text-primary font-medium">{opp.owner}</span>
              <span className="text-[11px] text-text-muted">· {opp.ownerTitle}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Pipeline Stage Stepper Bar */}
      <div className="w-full bg-surface-container-lowest p-space-md rounded-xl shadow-sm mb-space-lg">
        <div className="flex items-center justify-between relative">
          <div className="absolute left-8 right-8 top-4 h-1 bg-surface-container rounded-full z-0" />
          <div
            className="absolute left-8 top-4 h-1 bg-primary-container transition-all duration-500 rounded-full z-0"
            style={{ width: stageProgressWidth }}
          />

          {stages.map((st, idx) => {
            const isPast = idx < stageIndex;
            const isCurrent = idx === stageIndex;
            const isLocked = idx > stageIndex && st.key === 'Won';
            return (
              <button
                key={st.key}
                type="button"
                onClick={() => {
                  if (st.key === 'Won') {
                    createSalesOrder(opp.id);
                  } else {
                    updateOppStage(opp.id, st.key);
                  }
                }}
                className={`relative z-10 flex flex-col items-center gap-1.5 group ${
                  isLocked ? 'opacity-70 hover:opacity-100' : ''
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform ${
                    isPast
                      ? 'bg-primary-container text-on-primary'
                      : isCurrent
                      ? 'bg-deal-closing text-text-primary shadow-md scale-110'
                      : 'bg-surface-container text-text-muted'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isPast
                      ? 'check'
                      : isCurrent
                      ? 'handshake'
                      : st.key === 'Won'
                      ? 'lock'
                      : 'radio_button_unchecked'}
                  </span>
                </div>
                <div className="flex flex-col items-center text-center">
                  <span
                    className={`text-[13px] ${
                      isCurrent ? 'text-primary font-bold' : 'text-text-primary font-semibold'
                    }`}
                  >
                    {st.label}
                  </span>
                  <span
                    className={`text-[11px] ${
                      isCurrent
                        ? 'text-text-primary font-semibold bg-deal-closing/20 px-1.5 py-0.5 rounded'
                        : 'text-text-muted'
                    }`}
                  >
                    {isCurrent ? 'Current Active Stage' : st.sub}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Layout (8 cols / 4 cols) */}
      <div className="grid grid-cols-12 gap-space-lg items-start">
        {/* Left Column (8 cols) */}
        <div className="col-span-12 xl:col-span-8 flex flex-col gap-space-lg">
          {/* Branded Quote Container Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="p-space-lg bg-surface-container-low flex flex-wrap items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-md">
                <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center text-on-primary">
                  <span className="material-symbols-outlined text-[24px]">description</span>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-space-sm">
                    <span className="font-display text-[18px] font-bold text-text-primary">
                      Quote {opp.quote.id}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-on-surface-variant font-semibold">
                      <span className="material-symbols-outlined text-[14px]">
                        {opp.quote.status === 'Draft' ? 'edit' : 'lock'}
                      </span>
                      {opp.quote.status}
                    </span>
                  </div>
                  <span className="text-[12px] text-text-muted">
                    {opp.quote.version} · Generated on {opp.quote.generatedDate}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-space-lg text-right">
                <div className="flex flex-col">
                  <span className="text-[11px] text-text-muted uppercase font-semibold">
                    Valid Until
                  </span>
                  <span className="text-[13px] text-text-primary font-bold">
                    {opp.quote.validUntil}
                  </span>
                </div>
                <div className="h-8 w-px bg-surface-container-high" />
                <div className="flex flex-col">
                  <span className="text-[11px] text-text-muted uppercase font-semibold">
                    Primary Signer
                  </span>
                  <span className="text-[13px] text-text-primary font-semibold">
                    {opp.quote.primarySigner}
                  </span>
                  <span className="text-[12px] text-text-muted">{opp.quote.primarySignerTitle}</span>
                </div>
              </div>
            </div>

            {/* Commercial Line Items Table */}
            <div className="p-space-lg flex flex-col gap-space-md">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-display text-[18px] font-bold text-text-primary">
                  Commercial Line Items
                </span>
                <span className="text-[11px] text-text-muted">
                  Currency: USD ($) · Excludes custom telemetry extensions
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg bg-canvas-slate">
                <table className="w-full text-left text-[13px] border-collapse">
                  <thead>
                    <tr className="bg-surface-container text-text-muted text-[11px] uppercase tracking-wider">
                      <th className="py-3 px-4">Item SKU</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4">Unit</th>
                      <th className="py-3 px-4 text-center">Qty</th>
                      <th className="py-3 px-4 text-right">Unit Price</th>
                      <th className="py-3 px-4 text-right">Discount</th>
                      <th className="py-3 px-4 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="text-text-primary">
                    {opp.quote.lineItems.map((item, idx) => {
                      const grossLine = item.qty * item.unitPrice;
                      const discountAmt = grossLine * (item.discountPct / 100);
                      const netLine = grossLine - discountAmt;
                      return (
                        <tr
                          key={item.id}
                          className={`hover:bg-surface-container-lowest transition-colors ${
                            idx % 2 === 1 ? 'bg-surface-container-lowest/50' : ''
                          }`}
                        >
                          <td className="py-4 px-4 font-mono font-medium text-[12px] text-primary whitespace-nowrap">
                            {item.sku}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex flex-col">
                              <span className="font-semibold text-text-primary">{item.name}</span>
                              <span className="text-[12px] text-text-muted">{item.description}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-[11px] text-text-muted whitespace-nowrap">
                            {item.unit}
                          </td>
                          <td className="py-4 px-4 text-center font-mono font-semibold tabular-nums">
                            {item.qty}
                          </td>
                          <td className="py-4 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                            ${item.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-4 px-4 text-right whitespace-nowrap">
                            {item.discountPct > 0 ? (
                              <span className="inline-flex px-1.5 py-0.5 rounded bg-surface-container-high font-mono text-[12px] text-text-primary font-semibold tabular-nums">
                                {item.discountPct}% ($
                                {Math.round(discountAmt / item.qty).toLocaleString()})
                              </span>
                            ) : (
                              <span className="text-text-muted font-mono tabular-nums">0%</span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-right font-mono font-bold text-text-primary tabular-nums whitespace-nowrap">
                            ${netLine.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Financial Breakdown */}
              <div className="flex flex-col md:flex-row justify-between items-start pt-space-md gap-space-lg">
                <div className="flex flex-col max-w-sm gap-2">
                  <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                    Authorized Signatory
                  </span>
                  <div className="p-space-sm bg-surface-container-low rounded-lg flex items-center gap-space-sm">
                    <span className="material-symbols-outlined text-primary text-[24px]">
                      verified_user
                    </span>
                    <div className="flex flex-col">
                      <span className="text-[13px] text-text-primary font-bold">
                        {opp.quote.primarySigner}
                      </span>
                      <span className="text-[12px] text-text-muted">
                        {opp.quote.primarySignerEmail}
                      </span>
                    </div>
                    <span className="ml-auto text-[11px] px-2 py-0.5 rounded bg-primary/10 text-primary font-bold shrink-0">
                      Verified VP
                    </span>
                  </div>
                </div>

                <div className="w-full md:w-80 p-space-md rounded-xl bg-surface-container-low flex flex-col gap-2">
                  <div className="flex justify-between items-center text-text-muted text-[12px]">
                    <span>Subtotal (Gross)</span>
                    <span className="font-mono text-text-primary font-medium tabular-nums">
                      ${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-text-muted text-[12px]">
                    <span className="flex items-center gap-1">
                      Tax{' '}
                      <span className="text-[10px] px-1 py-0.2 rounded bg-surface-container font-mono">
                        {opp.quote.taxLabel}
                      </span>
                    </span>
                    <span className="font-mono text-text-primary font-medium tabular-nums">$0.00</span>
                  </div>
                  <div className="flex justify-between items-center text-text-muted text-[12px]">
                    <span>Estimated Annual Hosting</span>
                    <span className="font-mono text-text-primary font-medium">Included</span>
                  </div>
                  <div className="h-px bg-surface-container-high my-1" />
                  <div className="flex justify-between items-baseline pt-1">
                    <span className="font-display text-[18px] font-bold text-text-primary">
                      Grand Total
                    </span>
                    <div className="flex flex-col items-end">
                      <span className="font-display text-[28px] font-bold text-primary font-mono leading-none tabular-nums">
                        ${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                      <span className="text-[11px] text-text-muted">USD / Year 1</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes & Commercial Terms */}
            <div className="p-space-lg bg-canvas-slate flex flex-col gap-space-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-text-muted text-[18px]">gavel</span>
                <span className="text-[13px] text-text-primary font-bold">
                  Notes &amp; Commercial Terms
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md pt-1">
                <div className="flex flex-col p-space-sm rounded-lg bg-surface-container-lowest">
                  <span className="text-[11px] text-text-muted uppercase font-semibold">
                    Payment Timing
                  </span>
                  <span className="text-[13px] text-text-primary font-semibold mt-0.5">
                    Net 30 Cash Days
                  </span>
                  <span className="text-[12px] text-text-muted">
                    From validated digital signature invoice.
                  </span>
                </div>
                <div className="flex flex-col p-space-sm rounded-lg bg-surface-container-lowest">
                  <span className="text-[11px] text-text-muted uppercase font-semibold">
                    SLA Benchmark
                  </span>
                  <span className="text-[13px] text-text-primary font-semibold mt-0.5">
                    99.98% Uptime SLA
                  </span>
                  <span className="text-[12px] text-text-muted">
                    Enterprise 24/7 dedicated support desk.
                  </span>
                </div>
                <div className="flex flex-col p-space-sm rounded-lg bg-surface-container-lowest">
                  <span className="text-[11px] text-text-muted uppercase font-semibold">
                    Jurisdiction
                  </span>
                  <span className="text-[13px] text-text-primary font-semibold mt-0.5">
                    State of Delaware
                  </span>
                  <span className="text-[12px] text-text-muted">
                    Mutual indemnity caps locked at 1.5x ARR.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ERP Sync Banner */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-space-md">
              <div className="w-12 h-12 rounded-lg bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed shrink-0">
                <span className="material-symbols-outlined text-[24px]">terminal</span>
              </div>
              <div className="flex flex-col">
                <span className="font-display text-[17px] font-bold text-text-primary">
                  Ready to Trigger ERP Sync?
                </span>
                <span className="text-[12px] text-text-muted">
                  NetSuite &amp; Salesforce Revenue Cloud webhooks stand armed for automated posting upon quote acceptance.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowWebhookModal(true)}
              className="px-space-md py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              View Webhook Payload
            </button>
          </div>
        </div>

        {/* Right Column (4 cols) */}
        <div className="col-span-12 xl:col-span-4 flex flex-col gap-space-lg">
          {/* Quick Action Deck */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-sm">
            <span className="text-[11px] text-text-muted uppercase tracking-wider font-bold">
              Quick Actions
            </span>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={openReviseModal}
                className="w-full flex items-center justify-between px-space-md py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-text-primary text-[13px] font-semibold transition-colors group"
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    edit_document
                  </span>
                  Revise Quote (Create New Draft)
                </span>
                <span className="material-symbols-outlined text-text-muted text-[16px] group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  showToast(
                    `Direct acceptance magic link dispatched to ${opp.quote.primarySigner} (${opp.quote.primarySignerEmail}).`,
                    'success'
                  )
                }
                className="w-full flex items-center justify-between px-space-md py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-text-primary text-[13px] font-semibold transition-colors group"
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">send</span>
                  Send Acceptance Link
                </span>
                <span className="material-symbols-outlined text-text-muted text-[16px] group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>

              <button
                type="button"
                onClick={handleDownloadSummary}
                className="w-full flex items-center justify-between px-space-md py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-text-primary text-[13px] font-semibold transition-colors group"
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    download
                  </span>
                  Download Executive Summary
                </span>
                <span className="material-symbols-outlined text-text-muted text-[16px] group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>

          {/* Deal Intelligence Card */}
          <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <span className="font-display text-[18px] font-bold text-text-primary">
                Deal Intelligence
              </span>
              <span className="material-symbols-outlined text-text-muted text-[20px]">
                insights
              </span>
            </div>

            <div className="flex flex-col gap-space-md">
              <div className="flex justify-between items-center p-space-sm rounded-lg bg-surface-container-low">
                <div className="flex flex-col">
                  <span className="text-[11px] text-text-muted">Expected Close Date</span>
                  <span className="text-[13px] text-text-primary font-bold">
                    {opp.expectedCloseDate}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[11px] font-semibold tabular-nums">
                  {opp.daysLeft} Days Left
                </span>
              </div>

              <div className="flex justify-between items-center p-space-sm rounded-lg bg-surface-container-low">
                <div className="flex flex-col">
                  <span className="text-[11px] text-text-muted">Weighted ARR Value</span>
                  <span className="font-display text-[22px] font-bold text-text-primary font-mono tabular-nums">
                    ${weightedArr.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <span className="text-[11px] text-text-muted tabular-nums">
                  {opp.winRatePct}% Factor
                </span>
              </div>

              <div className="flex justify-between items-center p-space-sm rounded-lg bg-surface-container-low">
                <div className="flex flex-col">
                  <span className="text-[11px] text-text-muted">Primary Competitor</span>
                  <span className="text-[13px] text-text-primary font-semibold">
                    {opp.primaryCompetitor}
                  </span>
                </div>
                <span className="material-symbols-outlined material-symbols-filled text-deal-closing text-[18px]">
                  shield
                </span>
              </div>
            </div>

            <div className="p-space-md rounded-xl bg-canvas-slate flex items-center gap-space-md">
              <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-surface-container"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                  />
                  <path
                    className="text-primary"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeDasharray={`${opp.healthScore}, 100`}
                    strokeLinecap="round"
                    strokeWidth="3.5"
                  />
                </svg>
                <span className="absolute font-display text-[22px] font-bold text-text-primary tabular-nums">
                  {opp.healthScore}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[13px] font-bold text-text-primary">
                  High Velocity Score
                </span>
                <span className="text-[12px] text-text-muted">{opp.healthNote}</span>
              </div>
            </div>
          </div>

          {/* Commercial Audit Chain Tracker */}
          <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <span className="font-display text-[18px] font-bold text-text-primary">
                Commercial Audit Chain
              </span>
              <span className="text-[11px] text-primary font-bold uppercase tracking-wide">
                SOC-2 Verified
              </span>
            </div>

            <div className="relative pl-6 flex flex-col gap-space-lg">
              <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-surface-container" />
              {opp.auditChain.map((step) => (
                <div
                  key={step.id}
                  className={`relative flex flex-col ${step.completed ? '' : 'opacity-60'}`}
                >
                  <div
                    className={`absolute -left-6 top-1 w-3 h-3 rounded-full ring-4 ring-surface-container-lowest ${
                      step.active
                        ? 'bg-primary-container'
                        : step.completed
                        ? 'bg-primary'
                        : 'bg-surface-container'
                    }`}
                  />
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-[13px] ${
                        step.active
                          ? 'font-bold text-primary'
                          : step.completed
                          ? 'font-semibold text-text-primary'
                          : 'font-semibold text-text-muted'
                      }`}
                    >
                      {step.title}
                    </span>
                    <span className="text-[11px] text-text-muted tabular-nums shrink-0">
                      {step.timestamp}
                    </span>
                  </div>
                  <span className="text-[12px] text-text-muted">{step.detail}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Account Contact Micro-Profile Card */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex items-center gap-space-md">
            <SafeImage
              src={opp.contactAvatar}
              alt={opp.contactName}
              fallbackText={opp.contactName
                .split(' ')
                .map((w) => w[0])
                .join('')
                .slice(0, 2)}
              className="w-12 h-12 rounded-full object-cover shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] font-bold text-text-primary">{opp.contactName}</span>
                <span className="material-symbols-outlined text-primary text-[14px]">
                  check_circle
                </span>
              </div>
              <span className="text-[12px] text-text-muted truncate">{opp.contactCompanyNote}</span>
              <button
                type="button"
                onClick={() => setRoute('directory')}
                className="text-[11px] text-primary hover:underline text-left truncate"
              >
                {opp.contactEmail}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Revise Quote Modal */}
      {showReviseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-2xl p-space-lg flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[18px] font-bold text-text-primary">
                Revise Quote Line Items ({opp.quote.id})
              </h3>
              <button
                type="button"
                onClick={() => setShowReviseModal(false)}
                className="p-1 text-text-muted hover:text-text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {draftItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-2 items-center bg-surface-container-low p-3 rounded-lg"
                >
                  <div className="col-span-5">
                    <div className="text-[12px] font-bold text-text-primary">{item.name}</div>
                    <div className="text-[11px] font-mono text-primary">{item.sku}</div>
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] text-text-muted block">Qty</label>
                    <input
                      type="number"
                      min={1}
                      value={item.qty}
                      onChange={(e) => {
                        const qty = Math.max(1, Number(e.target.value) || 1);
                        setDraftItems((prev) =>
                          prev.map((d, i) => (i === idx ? { ...d, qty } : d))
                        );
                      }}
                      className="w-full px-2 py-1 bg-surface-container-lowest rounded text-[13px] font-mono"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] text-text-muted block">Disc %</label>
                    <input
                      type="number"
                      min={0}
                      max={40}
                      value={item.discountPct}
                      onChange={(e) => {
                        const discountPct = Math.min(40, Math.max(0, Number(e.target.value) || 0));
                        setDraftItems((prev) =>
                          prev.map((d, i) => (i === idx ? { ...d, discountPct } : d))
                        );
                      }}
                      className="w-full px-2 py-1 bg-surface-container-lowest rounded text-[13px] font-mono"
                    />
                  </div>
                  <div className="col-span-3 text-right font-mono font-bold text-[13px] tabular-nums">
                    $
                    {(
                      item.qty *
                      item.unitPrice *
                      (1 - item.discountPct / 100)
                    ).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleSaveDraft(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
              >
                Save as Draft
              </button>
              <button
                type="button"
                onClick={() => handleSaveDraft(true)}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold"
              >
                Lock &amp; Dispatch New Version
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Branded PDF Preview Modal */}
      {showPdfModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-2xl w-full max-w-2xl p-space-lg flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <div>
                <div className="font-display text-[20px] font-extrabold text-primary">
                  COLAKIN COMMERCIAL PROPOSAL
                </div>
                <div className="text-[12px] text-text-muted font-mono">
                  {opp.quote.id} · {opp.quote.version} · Valid until {opp.quote.validUntil}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPdfModal(false)}
                className="p-1 text-text-muted hover:text-text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-[12px] bg-surface-container-low p-4 rounded-lg">
              <div>
                <div className="text-text-muted uppercase text-[10px] font-bold">Prepared For</div>
                <div className="font-bold text-text-primary text-[14px]">{opp.organisationName}</div>
                <div>
                  Attn: {opp.quote.primarySigner} ({opp.quote.primarySignerTitle})
                </div>
                <div className="text-text-muted">{opp.quote.primarySignerEmail}</div>
              </div>
              <div className="text-right">
                <div className="text-text-muted uppercase text-[10px] font-bold">Opportunity Ref</div>
                <div className="font-mono font-bold text-text-primary">{opp.id}</div>
                <div>Owner: {opp.owner}</div>
                <div>Terms: Net 30 Cash Days</div>
              </div>
            </div>

            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-surface-border text-text-muted uppercase text-[10px]">
                  <th className="py-2">SKU</th>
                  <th className="py-2">Item</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {opp.quote.lineItems.map((li) => (
                  <tr key={li.id}>
                    <td className="py-2.5 font-mono text-primary">{li.sku}</td>
                    <td className="py-2.5 font-semibold">{li.name}</td>
                    <td className="py-2.5 text-right font-mono">{li.qty}</td>
                    <td className="py-2.5 text-right font-mono font-bold">
                      $
                      {(li.qty * li.unitPrice * (1 - li.discountPct / 100)).toLocaleString(
                        'en-US',
                        { minimumFractionDigits: 2 }
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex items-center justify-between pt-3 border-t border-surface-border">
              <span className="font-display font-bold text-[16px]">Total Commitment (Year 1)</span>
              <span className="font-mono font-extrabold text-[22px] text-primary">
                ${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPdfModal(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">print</span>
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Webhook Payload Modal */}
      {showWebhookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[17px] font-bold text-text-primary">
                Armed ERP Webhook Payload
              </h3>
              <button
                type="button"
                onClick={() => setShowWebhookModal(false)}
                className="p-1 text-text-muted hover:text-text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <pre className="bg-inverse-surface text-inverse-on-surface p-4 rounded-lg text-[11px] font-mono overflow-x-auto leading-relaxed">
              {JSON.stringify(
                {
                  event: 'quote.accepted.ready',
                  opportunityId: opp.id,
                  quoteId: opp.quote.id,
                  account: opp.organisationName,
                  amountUsd: subtotal,
                  taxExemption: opp.quote.taxLabel,
                  erpTargets: ['NetSuite-Prod', 'SFDC-RevCloud'],
                },
                null,
                2
              )}
            </pre>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowWebhookModal(false)}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
