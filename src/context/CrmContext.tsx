import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  ActionQueueItem,
  AuditTrailEntry,
  ContactRecord,
  InvoiceRecord,
  LeadRecord,
  NavRoute,
  NotificationItem,
  OpportunityRecord,
  OppStage,
  OrganisationRecord,
  QuoteLineItem,
} from '../types/crm';
import {
  INITIAL_ACTION_QUEUE,
  INITIAL_AUDIT_TRAIL,
  INITIAL_CONTACTS,
  INITIAL_INVOICES,
  INITIAL_LEADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OPPORTUNITIES,
  INITIAL_ORGANISATIONS,
} from '../data/seedData';

interface ToastState {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}

interface CrmContextValue {
  route: NavRoute;
  setRoute: (route: NavRoute) => void;
  leads: LeadRecord[];
  selectedLeadId: string;
  setSelectedLeadId: (id: string) => void;
  opportunities: OpportunityRecord[];
  selectedOppId: string;
  setSelectedOppId: (id: string) => void;
  invoices: InvoiceRecord[];
  selectedInvoiceId: string;
  setSelectedInvoiceId: (id: string) => void;
  organisations: OrganisationRecord[];
  selectedOrgId: string;
  setSelectedOrgId: (id: string) => void;
  contacts: ContactRecord[];
  actionQueue: ActionQueueItem[];
  auditTrail: AuditTrailEntry[];
  notifications: NotificationItem[];
  duplicatePending: boolean;
  toast: ToastState | null;
  showToast: (message: string, tone?: ToastState['tone']) => void;
  dismissToast: () => void;

  // Actions
  createLead: (payload: {
    title: string;
    organisationName: string;
    contactName: string;
    contactTitle: string;
    contactEmail: string;
    estArr: number;
    priority: LeadRecord['priority'];
    owner: string;
  }) => void;
  logLeadActivity: (leadId: string, title: string, description: string, actor?: string) => void;
  qualifyLead: (leadId: string, commercialNotes: string) => void;
  markLeadLost: (leadId: string, reason: string) => void;
  completeLeadAction: (leadId: string) => void;
  reassignLead: (leadId: string, newOwner: string) => void;
  toggleActionQueueItem: (actionId: string) => void;
  updateOppStage: (oppId: string, stage: OppStage) => void;
  reviseQuoteItems: (oppId: string, lineItems: QuoteLineItem[], lockAndSend: boolean) => void;
  createSalesOrder: (oppId: string) => string;
  recordPayment: (
    invoiceId: string,
    payload: {
      amount: number;
      date: string;
      method: string;
      reference: string;
      remitterBank: string;
    }
  ) => void;
  reversePayment: (
    invoiceId: string,
    paymentId: string,
    reason: string,
    notes: string
  ) => void;
  createOrganisation: (payload: {
    name: string;
    domain: string;
    countryCode: string;
    region: OrganisationRecord['region'];
    industry: string;
    industryCategory: OrganisationRecord['industryCategory'];
    owner: string;
    contactName: string;
    contactTitle: string;
    contactEmail: string;
  }) => void;
  addContactToOrg: (
    orgId: string,
    payload: {
      name: string;
      title: string;
      email: string;
      phone: string;
      roleBadge: string;
      consentStatus: string;
    }
  ) => void;
  mergeDuplicateOrg: () => void;
  dismissDuplicateAlert: () => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const CrmContext = createContext<CrmContextValue | null>(null);

function makeShaHash(): string {
  const hex = '0123456789abcdef';
  let part1 = '';
  let part2 = '';
  for (let i = 0; i < 8; i++) {
    part1 += hex[Math.floor(Math.random() * 16)];
    part2 += hex[Math.floor(Math.random() * 16)];
  }
  return `${part1}...${part2.slice(0, 6)}`;
}

function nowTimestamp(): string {
  return '06 Dec 2026 • ' + new Date().toTimeString().slice(0, 8);
}

export const CrmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<NavRoute>('dashboard');
  const [leads, setLeads] = useState<LeadRecord[]>(INITIAL_LEADS);
  const [selectedLeadId, setSelectedLeadId] = useState<string>(INITIAL_LEADS[0].id);
  const [opportunities, setOpportunities] = useState<OpportunityRecord[]>(INITIAL_OPPORTUNITIES);
  const [selectedOppId, setSelectedOppId] = useState<string>(INITIAL_OPPORTUNITIES[0].id);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(INITIAL_INVOICES);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>(INITIAL_INVOICES[0].id);
  const [organisations, setOrganisations] = useState<OrganisationRecord[]>(INITIAL_ORGANISATIONS);
  const [selectedOrgId, setSelectedOrgId] = useState<string>(INITIAL_ORGANISATIONS[0].id);
  const [contacts, setContacts] = useState<ContactRecord[]>(INITIAL_CONTACTS);
  const [actionQueue, setActionQueue] = useState<ActionQueueItem[]>(INITIAL_ACTION_QUEUE);
  const [auditTrail, setAuditTrail] = useState<AuditTrailEntry[]>(INITIAL_AUDIT_TRAIL);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [duplicatePending, setDuplicatePending] = useState<boolean>(true);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, tone: ToastState['tone'] = 'info') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3600);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const appendAudit = useCallback(
    (entry: Omit<AuditTrailEntry, 'id' | 'timestamp' | 'shaHash'>) => {
      setAuditTrail((prev) => [
        {
          ...entry,
          id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: nowTimestamp(),
          shaHash: makeShaHash(),
        },
        ...prev,
      ]);
    },
    []
  );

  const createLead: CrmContextValue['createLead'] = useCallback(
    (payload) => {
      const id = `LEAD-2026-0${122 + leads.length}`;
      const initials = payload.organisationName
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      const newLead: LeadRecord = {
        id,
        title: payload.title,
        organisationId: `org-${Date.now()}`,
        organisationName: payload.organisationName,
        organisationInitials: initials || 'CL',
        industry: 'Enterprise Financial & Tech',
        footprint: 'North America / EMEA',
        headcount: '850+ Employees',
        annualRevenue: '$240M USD',
        website: `${payload.organisationName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
        legalEntity: `${payload.organisationName} Corp`,
        tierLabel: 'Tier 1 Prospect',
        contactName: payload.contactName,
        contactTitle: payload.contactTitle,
        contactEmail: payload.contactEmail,
        contactPhone: '+1 (212) 555-0188',
        contactExt: 'Ext 100',
        consentStatus: 'GDPR Opt-in',
        consentNote: 'Captured via Manager direct creation workflow with compliant opt-in.',
        preferredComm: 'English (US)',
        attribution: 'Direct Executive Outreach',
        stage: 'New',
        priority: payload.priority,
        owner: payload.owner,
        createdDate: '06 Dec 2026',
        estArr: payload.estArr,
        score: 78,
        winLikelihood: 74,
        scoreFactors: [
          {
            id: `sf-${Date.now()}-1`,
            icon: 'verified',
            title: 'Target ICP Firmographic Fit',
            description: 'Enterprise tier match with verified budget authority',
            points: 48,
          },
          {
            id: `sf-${Date.now()}-2`,
            icon: 'mark_email_read',
            title: 'Direct Stakeholder Identified',
            description: `${payload.contactName} (${payload.contactTitle}) verified`,
            points: 30,
          },
        ],
        mandatoryNextAction: {
          title: 'Conduct initial discovery & compliance briefing',
          dueLabel: 'Tomorrow 11:00 AM',
          description: 'Schedule 30-minute discovery call to confirm commercial scope and SLA.',
          assignee: payload.owner,
          assigneeInitials: payload.owner
            .split(' ')
            .map((p) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
          completed: false,
        },
        commercialStepNotes:
          'Initial commercial intake recorded. Discovery briefing required prior to qualification.',
        activities: [
          {
            id: `act-${Date.now()}`,
            title: 'Lead Created in Pipeline',
            timestamp: 'Dec 06, Just now',
            description: `Registered ${payload.title} for ${payload.organisationName} ($${payload.estArr.toLocaleString()} est. ARR).`,
            actor: payload.owner,
            tone: 'primary',
          },
        ],
      };

      setLeads((prev) => [newLead, ...prev]);
      setSelectedLeadId(id);
      appendAudit({
        title: `New Lead Registered • ${payload.organisationName}`,
        badge: `$${payload.estArr.toLocaleString()} Est. ARR`,
        badgeTone: 'blue',
        description: `${payload.title} assigned to ${payload.owner} with mandatory first next action scheduled.`,
        actor: `${payload.owner} (Manager)`,
        nodeOrRef: id,
        category: 'Lead',
      });
      showToast(`Lead "${payload.title}" created and assigned to ${payload.owner}.`, 'success');
    },
    [leads.length, appendAudit, showToast]
  );

  const logLeadActivity: CrmContextValue['logLeadActivity'] = useCallback(
    (leadId, title, description, actor = 'Alex Morgan') => {
      setLeads((prev) =>
        prev.map((l) => {
          if (l.id !== leadId) return l;
          const boostedScore = Math.min(99, l.score + 3);
          return {
            ...l,
            score: boostedScore,
            activities: [
              {
                id: `act-${Date.now()}`,
                title,
                timestamp: 'Dec 06, Just now',
                description,
                actor,
                tone: 'primary',
              },
              ...l.activities,
            ],
          };
        })
      );
      appendAudit({
        title: `Activity Logged: ${title}`,
        badge: 'Touchpoint Verified',
        badgeTone: 'blue',
        description,
        actor,
        nodeOrRef: leadId,
        category: 'Lead',
      });
      showToast(`Activity "${title}" logged to timeline.`, 'success');
    },
    [appendAudit, showToast]
  );

  const qualifyLead: CrmContextValue['qualifyLead'] = useCallback(
    (leadId, commercialNotes) => {
      const target = leads.find((l) => l.id === leadId);
      if (!target) return;
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                stage: 'Qualified',
                commercialStepNotes: commercialNotes,
                activities: [
                  {
                    id: `act-${Date.now()}`,
                    title: 'Qualification Gate Approved',
                    timestamp: 'Dec 06, Just now',
                    description: `Manager+ elevation approved qualification. Notes: ${commercialNotes}`,
                    actor: 'Alex Morgan',
                    tone: 'primary',
                  },
                  ...l.activities,
                ],
              }
            : l
        )
      );
      appendAudit({
        title: `Lead Qualified • ${target.organisationName}`,
        badge: 'Manager+ Approved',
        badgeTone: 'emerald',
        description: `Lead ${leadId} (${target.title}) passed Qualification Gate. Consensus: ${commercialNotes}`,
        actor: 'Alex Morgan (Manager)',
        nodeOrRef: leadId,
        category: 'Lead',
      });
      showToast(`Lead qualified & linked opportunity ready for ${target.organisationName}.`, 'success');
    },
    [leads, appendAudit, showToast]
  );

  const markLeadLost: CrmContextValue['markLeadLost'] = useCallback(
    (leadId, reason) => {
      const target = leads.find((l) => l.id === leadId);
      if (!target) return;
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                stage: 'Lost',
                lostReason: reason,
                activities: [
                  {
                    id: `act-${Date.now()}`,
                    title: 'Lead Marked as Lost',
                    timestamp: 'Dec 06, Just now',
                    description: `Disqualification reason recorded: ${reason}`,
                    actor: 'Alex Morgan',
                    tone: 'amber',
                  },
                  ...l.activities,
                ],
              }
            : l
        )
      );
      appendAudit({
        title: `Lead Closed Lost • ${target.organisationName}`,
        badge: 'Reason Logged',
        badgeTone: 'error',
        description: `Lead ${leadId} closed as Lost. Statutory reason: ${reason}`,
        actor: 'Alex Morgan (Manager)',
        nodeOrRef: leadId,
        category: 'Lead',
      });
      showToast(`Lead marked as Lost. Reason logged to audit trail.`, 'warning');
    },
    [leads, appendAudit, showToast]
  );

  const completeLeadAction: CrmContextValue['completeLeadAction'] = useCallback(
    (leadId) => {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                mandatoryNextAction: { ...l.mandatoryNextAction, completed: true },
                activities: [
                  {
                    id: `act-${Date.now()}`,
                    title: `Completed: ${l.mandatoryNextAction.title}`,
                    timestamp: 'Dec 06, Just now',
                    description: 'Mandatory next action verified complete under BRD strict rule.',
                    actor: 'Alex Morgan',
                    tone: 'secondary',
                  },
                  ...l.activities,
                ],
              }
            : l
        )
      );
      appendAudit({
        title: 'Mandatory First Next Action Completed',
        badge: 'SLA Met',
        badgeTone: 'emerald',
        description: `Mandatory commercial follow-up completed for lead ${leadId}.`,
        actor: 'Alex Morgan (Manager)',
        nodeOrRef: leadId,
        category: 'Lead',
      });
      showToast('Mandatory next action marked complete and logged.', 'success');
    },
    [appendAudit, showToast]
  );

  const reassignLead: CrmContextValue['reassignLead'] = useCallback(
    (leadId, newOwner) => {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                owner: newOwner,
                activities: [
                  {
                    id: `act-${Date.now()}`,
                    title: `Lead Reassigned to ${newOwner}`,
                    timestamp: 'Dec 06, Just now',
                    description: `Ownership transferred by Manager Alex Morgan to ${newOwner}.`,
                    actor: 'Alex Morgan',
                    tone: 'muted',
                  },
                  ...l.activities,
                ],
              }
            : l
        )
      );
      appendAudit({
        title: `Lead Ownership Transferred → ${newOwner}`,
        badge: 'RBAC Audited',
        badgeTone: 'neutral',
        description: `Lead ${leadId} reassigned to ${newOwner}.`,
        actor: 'Alex Morgan (Manager)',
        nodeOrRef: leadId,
        category: 'Lead',
      });
      showToast(`Lead reassigned to ${newOwner}.`, 'info');
    },
    [appendAudit, showToast]
  );

  const toggleActionQueueItem: CrmContextValue['toggleActionQueueItem'] = useCallback(
    (actionId) => {
      let toggledItem: ActionQueueItem | undefined;
      setActionQueue((prev) =>
        prev.map((item) => {
          if (item.id !== actionId) return item;
          toggledItem = { ...item, completed: !item.completed };
          return toggledItem;
        })
      );
      setTimeout(() => {
        if (toggledItem) {
          appendAudit({
            title: toggledItem.completed
              ? `Queue Action Completed: ${toggledItem.title}`
              : `Queue Action Reopened: ${toggledItem.title}`,
            badge: toggledItem.completed ? 'Auto-Logged' : 'Reopened',
            badgeTone: toggledItem.completed ? 'emerald' : 'neutral',
            description: toggledItem.description,
            actor: 'Alex Morgan (Manager)',
            nodeOrRef: actionId.toUpperCase(),
            category: 'Lead',
          });
        }
      }, 0);
    },
    [appendAudit]
  );

  const updateOppStage: CrmContextValue['updateOppStage'] = useCallback(
    (oppId, stage) => {
      const winMap: Record<OppStage, number> = {
        Discovery: 20,
        Proposal: 40,
        Negotiation: 70,
        Won: 100,
      };
      const forecastMap: Record<OppStage, OpportunityRecord['forecastCategory']> = {
        Discovery: 'Pipeline',
        Proposal: 'Best Case',
        Negotiation: 'Commit',
        Won: 'Closed',
      };
      setOpportunities((prev) =>
        prev.map((o) =>
          o.id === oppId
            ? {
                ...o,
                stage,
                winRatePct: winMap[stage],
                forecastCategory: forecastMap[stage],
              }
            : o
        )
      );
      appendAudit({
        title: `Opportunity ${oppId} Stage Updated → ${stage}`,
        badge: `${winMap[stage]}% Probability`,
        badgeTone: stage === 'Won' ? 'emerald' : 'blue',
        description: `Pipeline progression updated by Alex Morgan to ${stage}.`,
        actor: 'Alex Morgan',
        nodeOrRef: oppId,
        category: 'Quote',
      });
      showToast(`Opportunity moved to ${stage} (${winMap[stage]}%).`, 'info');
    },
    [appendAudit, showToast]
  );

  const reviseQuoteItems: CrmContextValue['reviseQuoteItems'] = useCallback(
    (oppId, lineItems, lockAndSend) => {
      const total = lineItems.reduce(
        (sum, item) => sum + item.qty * item.unitPrice * (1 - item.discountPct / 100),
        0
      );
      setOpportunities((prev) =>
        prev.map((o) => {
          if (o.id !== oppId) return o;
          const nextNum = Number(o.quote.id.split('-').pop() || '18') + 1;
          const nextId = `Q-2026-00${nextNum}`;
          return {
            ...o,
            dealValue: Math.round(total),
            quote: {
              ...o.quote,
              id: o.quote.status === 'Draft' ? o.quote.id : nextId,
              version: lockAndSend ? 'Commercial Version 2.2' : 'Draft Revision',
              status: lockAndSend ? 'Sent (Locked)' : 'Draft',
              lineItems,
            },
          };
        })
      );
      appendAudit({
        title: lockAndSend
          ? `Revised Quote Locked & Dispatched ($${total.toLocaleString()})`
          : `Quote Draft Saved ($${total.toLocaleString()})`,
        badge: lockAndSend ? 'Locked' : 'Draft',
        badgeTone: lockAndSend ? 'blue' : 'neutral',
        description: `Commercial line items updated for opportunity ${oppId}.`,
        actor: 'Alex Morgan',
        nodeOrRef: oppId,
        category: 'Quote',
      });
      showToast(
        lockAndSend
          ? 'Revised quote locked and dispatched to primary signer.'
          : 'Quote draft saved with updated pricing.',
        'success'
      );
    },
    [appendAudit, showToast]
  );

  const createSalesOrder: CrmContextValue['createSalesOrder'] = useCallback(
    (oppId) => {
      const opp = opportunities.find((o) => o.id === oppId);
      const soId = opp?.salesOrderId || `SO-2026-00${91 + opportunities.length}`;
      setOpportunities((prev) =>
        prev.map((o) =>
          o.id === oppId
            ? {
                ...o,
                stage: 'Won',
                winRatePct: 100,
                forecastCategory: 'Closed',
                salesOrderId: soId,
                quote: { ...o.quote, status: 'Accepted' },
                auditChain: o.auditChain.map((step) => ({
                  ...step,
                  completed: true,
                  active: step.id.endsWith('4'),
                  timestamp: step.timestamp === 'Pending' ? 'Dec 06, Just now' : step.timestamp,
                })),
              }
            : o
        )
      );
      appendAudit({
        title: `Sales Order ${soId} Executed • ${oppId} Won`,
        badge: `$${(opp?.dealValue || 84000).toLocaleString()} Won`,
        badgeTone: 'amber',
        description: `Accepted Quote ${opp?.quote.id} converted to binding Sales Order ${soId}.`,
        actor: 'Alex Morgan (Manager)',
        nodeOrRef: soId,
        category: 'Order',
      });
      showToast(`Sales Order ${soId} executed and linked to ledger.`, 'success');
      return soId;
    },
    [opportunities, appendAudit, showToast]
  );

  const recordPayment: CrmContextValue['recordPayment'] = useCallback(
    (invoiceId, payload) => {
      const inv = invoices.find((i) => i.id === invoiceId);
      if (!inv) return;
      const newTranche = {
        id: `PAY-${Date.now().toString().slice(-5)}`,
        label: `Tranche #${inv.payments.length + 1} ${payload.method.split(' ')[0]}`,
        status: 'Settled' as const,
        clearedDate: payload.date,
        reference: payload.reference || `WIRE-${Math.floor(10000 + Math.random() * 89999)}`,
        amount: payload.amount,
        accountCredited: 'JPMorgan Chase Operational',
        authorizedBy: 'Alex Morgan (Mgr)',
        remitterBank: payload.remitterBank || 'Citibank Institutional NY',
        bankBatch: `#${Math.floor(9921 + Math.random() * 50)}`,
      };
      setInvoices((prev) =>
        prev.map((item) =>
          item.id === invoiceId ? { ...item, payments: [newTranche, ...item.payments] } : item
        )
      );
      appendAudit({
        title: `Payment $${payload.amount.toLocaleString('en-US', {
          minimumFractionDigits: 2,
        })} Cleared & Recorded`,
        badge: 'Revenue Recognized',
        badgeTone: 'emerald',
        description: `Matched via reference ${newTranche.reference}. Earned revenue recognized under BR-PY-03 compliance rules.`,
        actor: 'Alex Morgan (Manager)',
        nodeOrRef: `Node #TX-${Math.floor(44020 + Math.random() * 80)}`,
        category: 'Payment',
        invoiceId,
      });
      showToast(
        `Payment of $${payload.amount.toLocaleString('en-US', {
          minimumFractionDigits: 2,
        })} recorded to immutable ledger.`,
        'success'
      );
    },
    [invoices, appendAudit, showToast]
  );

  const reversePayment: CrmContextValue['reversePayment'] = useCallback(
    (invoiceId, paymentId, reason, notes) => {
      const inv = invoices.find((i) => i.id === invoiceId);
      const targetPay = inv?.payments.find((p) => p.id === paymentId);
      if (!inv || !targetPay) return;

      setInvoices((prev) =>
        prev.map((item) =>
          item.id === invoiceId
            ? {
                ...item,
                payments: item.payments.map((p) =>
                  p.id === paymentId
                    ? { ...p, status: 'Reversed', reversalReason: reason, reversalNotes: notes }
                    : p
                ),
              }
            : item
        )
      );

      appendAudit({
        title: `Payment Reversal Executed ($${targetPay.amount.toLocaleString('en-US', {
          minimumFractionDigits: 2,
        })})`,
        badge: 'Compensating Entry',
        badgeTone: 'error',
        description: `Ref ${targetPay.reference} reversed. Reason: ${reason}. Memo: ${notes}`,
        actor: 'Alex Morgan (Manager)',
        nodeOrRef: targetPay.reference,
        category: 'Payment',
        invoiceId,
      });
      showToast(`Payment ${targetPay.reference} reversed and logged to audit trail.`, 'warning');
    },
    [invoices, appendAudit, showToast]
  );

  const createOrganisation: CrmContextValue['createOrganisation'] = useCallback(
    (payload) => {
      const orgId = `org-${Date.now()}`;
      const initials = payload.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      const newOrg: OrganisationRecord = {
        id: orgId,
        initials: initials || 'CO',
        avatarBg: 'bg-primary-container text-on-primary',
        name: payload.name,
        legalName: `${payload.name} Inc.`,
        countryCode: payload.countryCode.toUpperCase(),
        region: payload.region,
        domain: payload.domain,
        owner: payload.owner,
        pod: 'Enterprise Direct',
        industry: payload.industry,
        industryCategory: payload.industryCategory,
        industryTier: 'Enterprise Tier',
        tierBadge: 'New Account',
        accountStatus: 'prospect',
        consentBasis: 'consent',
        designatedContact: payload.contactName,
        designatedTitle: payload.contactTitle,
        totalContacts: 1,
        visibleContacts: 1,
        pipelineSummaryTop: 'New Prospect',
        pipelineSummaryBottom: 'Onboarding Active',
        hasHotLead: false,
        complianceStatus: 'Tax & KYC Valid',
        complianceVerified: true,
        location: `${payload.countryCode.toUpperCase()} Regional HQ`,
        ein: `REG-${Math.floor(100000 + Math.random() * 899999)}`,
        billingAddressLine1: '100 Corporate Plaza, Floor 12',
        billingAddressLine2: `${payload.countryCode.toUpperCase()} Commercial District`,
        taxStatus: 'Verified Standard',
        paymentTerms: 'Net 30 Standard MSA',
        verifiedLegal: true,
      };
      const newContact: ContactRecord = {
        id: `con-${Date.now()}`,
        initials: payload.contactName
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
        name: payload.contactName,
        title: payload.contactTitle,
        organisationId: orgId,
        organisationName: payload.name,
        email: payload.contactEmail,
        phone: '+1 (212) 555-0133',
        roleBadge: 'Decision Maker',
        isPrimary: true,
        consentStatus: 'Explicit GDPR Consent',
        otherEntitiesCount: 0,
        doNotContact: false,
      };
      setOrganisations((prev) => [newOrg, ...prev]);
      setContacts((prev) => [newContact, ...prev]);
      setSelectedOrgId(orgId);
      appendAudit({
        title: `Organisation Created • ${payload.name}`,
        badge: 'Directory Master',
        badgeTone: 'blue',
        description: `Registered ${payload.name} (${payload.domain}) with primary contact ${payload.contactName}.`,
        actor: 'Alex Morgan (Manager)',
        nodeOrRef: payload.domain,
        category: 'Directory',
      });
      showToast(`Organisation "${payload.name}" added to directory.`, 'success');
    },
    [appendAudit, showToast]
  );

  const addContactToOrg: CrmContextValue['addContactToOrg'] = useCallback(
    (orgId, payload) => {
      const org = organisations.find((o) => o.id === orgId);
      if (!org) return;
      const newContact: ContactRecord = {
        id: `con-${Date.now()}`,
        initials: payload.name
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
        name: payload.name,
        title: payload.title,
        organisationId: orgId,
        organisationName: org.name,
        email: payload.email,
        phone: payload.phone,
        roleBadge: payload.roleBadge,
        isPrimary: false,
        consentStatus: payload.consentStatus,
        otherEntitiesCount: 0,
        doNotContact: false,
      };
      setContacts((prev) => [newContact, ...prev]);
      setOrganisations((prev) =>
        prev.map((o) =>
          o.id === orgId
            ? {
                ...o,
                totalContacts: o.totalContacts + 1,
                visibleContacts: o.visibleContacts + 1,
              }
            : o
        )
      );
      appendAudit({
        title: `Stakeholder Linked • ${payload.name}`,
        badge: org.name,
        badgeTone: 'blue',
        description: `Added ${payload.name} (${payload.title}) to ${org.name} with ${payload.consentStatus}.`,
        actor: 'Alex Morgan (Manager)',
        nodeOrRef: payload.email,
        category: 'Directory',
      });
      showToast(`Added ${payload.name} to ${org.name}.`, 'success');
    },
    [organisations, appendAudit, showToast]
  );

  const mergeDuplicateOrg = useCallback(() => {
    setDuplicatePending(false);
    setOrganisations((prev) =>
      prev.map((o) =>
        o.id === 'org-apex'
          ? {
              ...o,
              totalContacts: o.totalContacts + 2,
              visibleContacts: o.visibleContacts + 2,
            }
          : o
      )
    );
    appendAudit({
      title: 'Entity Merge Executed • Apex Global Clearing LLC → Apex Financial Group',
      badge: 'Deduplicated',
      badgeTone: 'emerald',
      description:
        'Normalized domain & EIN match (98%) consolidated. Subsidiary contacts and pipeline references preserved.',
      actor: 'Alex Morgan (Manager)',
      nodeOrRef: 'EIN: US-9482103',
      category: 'Directory',
    });
    showToast('Entities merged cleanly into Apex Financial Group.', 'success');
  }, [appendAudit, showToast]);

  const dismissDuplicateAlert = useCallback(() => {
    setDuplicatePending(false);
    showToast('Duplicate candidate dismissed from active triage.', 'info');
  }, [showToast]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  return (
    <CrmContext.Provider
      value={{
        route,
        setRoute,
        leads,
        selectedLeadId,
        setSelectedLeadId,
        opportunities,
        selectedOppId,
        setSelectedOppId,
        invoices,
        selectedInvoiceId,
        setSelectedInvoiceId,
        organisations,
        selectedOrgId,
        setSelectedOrgId,
        contacts,
        actionQueue,
        auditTrail,
        notifications,
        duplicatePending,
        toast,
        showToast,
        dismissToast,
        createLead,
        logLeadActivity,
        qualifyLead,
        markLeadLost,
        completeLeadAction,
        reassignLead,
        toggleActionQueueItem,
        updateOppStage,
        reviseQuoteItems,
        createSalesOrder,
        recordPayment,
        reversePayment,
        createOrganisation,
        addContactToOrg,
        mergeDuplicateOrg,
        dismissDuplicateAlert,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </CrmContext.Provider>
  );
};

export function useCrm(): CrmContextValue {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used within CrmProvider');
  return ctx;
}
