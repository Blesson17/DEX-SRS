export type NavRoute =
  | 'dashboard'
  | 'leads'
  | 'opportunities'
  | 'orders'
  | 'directory'
  | 'reports'
  | 'audit-trail'
  | 'analytics';

export type LeadStage = 'New' | 'Contacted' | 'Demo Done' | 'Qualified' | 'Lost';
export type OppStage = 'Discovery' | 'Proposal' | 'Negotiation' | 'Won';

export interface ActivityEvent {
  id: string;
  title: string;
  timestamp: string;
  description: string;
  actor: string;
  tone: 'primary' | 'secondary' | 'muted' | 'amber';
}

export interface ScoreFactor {
  id: string;
  icon: string;
  title: string;
  description: string;
  points: number;
}

export interface LeadRecord {
  id: string;
  title: string;
  organisationId: string;
  organisationName: string;
  organisationInitials: string;
  industry: string;
  footprint: string;
  headcount: string;
  annualRevenue: string;
  website: string;
  legalEntity: string;
  tierLabel: string;
  contactName: string;
  contactTitle: string;
  contactEmail: string;
  contactPhone: string;
  contactExt: string;
  contactAvatar?: string;
  hqImage?: string;
  consentStatus: string;
  consentNote: string;
  preferredComm: string;
  attribution: string;
  stage: LeadStage;
  priority: 'High Priority' | 'Medium' | 'Standard';
  owner: string;
  createdDate: string;
  estArr: number;
  score: number;
  winLikelihood: number;
  scoreFactors: ScoreFactor[];
  mandatoryNextAction: {
    title: string;
    dueLabel: string;
    description: string;
    assignee: string;
    assigneeInitials: string;
    completed: boolean;
  };
  commercialStepNotes: string;
  lostReason?: string;
  activities: ActivityEvent[];
}

export interface QuoteLineItem {
  id: string;
  sku: string;
  name: string;
  description: string;
  unit: string;
  qty: number;
  unitPrice: number;
  discountPct: number;
}

export interface QuoteRecord {
  id: string;
  version: string;
  generatedDate: string;
  validUntil: string;
  status: 'Sent (Locked)' | 'Draft' | 'Accepted';
  primarySigner: string;
  primarySignerTitle: string;
  primarySignerEmail: string;
  taxRatePct: number;
  taxLabel: string;
  lineItems: QuoteLineItem[];
}

export interface OpportunityRecord {
  id: string;
  title: string;
  tierBadge: string;
  organisationId: string;
  organisationName: string;
  dealValue: number;
  stage: OppStage;
  winRatePct: number;
  forecastCategory: 'Commit' | 'Best Case' | 'Pipeline' | 'Closed';
  owner: string;
  ownerInitials: string;
  ownerTitle: string;
  expectedCloseDate: string;
  daysLeft: number;
  primaryCompetitor: string;
  healthScore: number;
  healthNote: string;
  stageDates: {
    discovery: string;
    proposal: string;
    negotiation: string;
    won: string;
  };
  quote: QuoteRecord;
  salesOrderId?: string;
  contactName: string;
  contactCompanyNote: string;
  contactEmail: string;
  contactAvatar?: string;
  auditChain: {
    id: string;
    title: string;
    timestamp: string;
    detail: string;
    completed: boolean;
    active?: boolean;
  }[];
}

export interface PaymentTranche {
  id: string;
  label: string;
  status: 'Settled' | 'Reversed';
  clearedDate: string;
  reference: string;
  amount: number;
  accountCredited: string;
  authorizedBy: string;
  remitterBank: string;
  bankBatch: string;
  reversalReason?: string;
  reversalNotes?: string;
}

export interface InvoiceRecord {
  id: string;
  salesOrderId: string;
  opportunityId: string;
  organisationName: string;
  grossValue: number;
  dueDate: string;
  daysRemaining: number;
  series: string;
  payments: PaymentTranche[];
}

export interface ContactRecord {
  id: string;
  initials: string;
  name: string;
  title: string;
  organisationId: string;
  organisationName: string;
  email: string;
  phone: string;
  roleBadge: string;
  isPrimary: boolean;
  consentStatus: string;
  otherEntitiesCount: number;
  doNotContact: boolean;
  avatar?: string;
}

export interface OrganisationRecord {
  id: string;
  initials: string;
  avatarBg: string;
  name: string;
  legalName: string;
  countryCode: string;
  region: 'us' | 'uk' | 'eu' | 'apac';
  domain: string;
  owner: string;
  pod: string;
  industry: string;
  industryCategory: 'bank' | 'tech' | 'enterprise' | 'regulator';
  industryTier: string;
  tierBadge: string;
  accountStatus: 'customer' | 'prospect' | 'dormant';
  consentBasis: 'consent' | 'legitimate' | 'inbound';
  designatedContact: string;
  designatedTitle: string;
  totalContacts: number;
  visibleContacts: number;
  pipelineSummaryTop: string;
  pipelineSummaryBottom: string;
  hasHotLead: boolean;
  complianceStatus: string;
  complianceVerified: boolean;
  location: string;
  ein: string;
  billingAddressLine1: string;
  billingAddressLine2: string;
  taxStatus: string;
  paymentTerms: string;
  verifiedLegal: boolean;
  connectedOpp?: {
    id: string;
    title: string;
    amount: string;
    stageLabel: string;
  };
  connectedLead?: {
    title: string;
    scoreLabel: string;
    stageBadge: string;
  };
  connectedQuote?: {
    id: string;
    subtitle: string;
    statusLabel: string;
  };
}

export interface ActionQueueItem {
  id: string;
  tab: 'overdue' | 'today' | 'this-week';
  title: string;
  badgeText: string;
  badgeTone: 'error' | 'amber' | 'neutral';
  description: string;
  arrLabel?: string;
  assignee: string;
  stageBadge?: string;
  completed: boolean;
  actionType?: 'sign' | 'exception' | 'view';
  targetRoute?: NavRoute;
}

export interface AuditTrailEntry {
  id: string;
  title: string;
  badge?: string;
  badgeTone?: 'emerald' | 'neutral' | 'amber' | 'blue' | 'error';
  timestamp: string;
  description: string;
  actor: string;
  nodeOrRef: string;
  category: 'Payment' | 'Invoice' | 'Order' | 'Quote' | 'Lead' | 'Directory';
  shaHash: string;
  invoiceId?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timeAgo: string;
  unread: boolean;
  targetRoute: NavRoute;
}
