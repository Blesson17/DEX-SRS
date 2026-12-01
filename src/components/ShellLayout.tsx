import React, { useMemo, useState, useRef, useEffect } from 'react';
import { useCrm } from '../context/CrmContext';
import { COLAKIN_LOGO_URL } from '../data/seedData';
import { NavRoute } from '../types/crm';

const OPERATIONS_NAV: { id: NavRoute; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid_view' },
  { id: 'leads', label: 'Leads', icon: 'filter_alt' },
  { id: 'opportunities', label: 'Opportunities & Quotes', icon: 'trending_up' },
  { id: 'orders', label: 'Orders & Invoices', icon: 'receipt_long' },
  { id: 'directory', label: 'Directory', icon: 'corporate_fare' },
];

const GOVERNANCE_NAV: { id: NavRoute; label: string; icon: string }[] = [
  { id: 'reports', label: 'Activity Reports', icon: 'assessment' },
  { id: 'audit-trail', label: 'Audit Trail', icon: 'history_edu' },
];

export const ShellLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    route,
    setRoute,
    leads,
    opportunities,
    invoices,
    organisations,
    setSelectedLeadId,
    setSelectedOppId,
    setSelectedInvoiceId,
    setSelectedOrgId,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    toast,
    dismissToast,
  } = useCrm();

  const [logoError, setLogoError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const items: {
      id: string;
      kind: string;
      title: string;
      subtitle: string;
      onSelect: () => void;
    }[] = [];

    leads.forEach((l) => {
      if (
        l.title.toLowerCase().includes(q) ||
        l.organisationName.toLowerCase().includes(q) ||
        l.contactName.toLowerCase().includes(q) ||
        String(l.estArr).includes(q)
      ) {
        items.push({
          id: `sr-lead-${l.id}`,
          kind: 'Lead',
          title: l.title,
          subtitle: `${l.organisationName} · $${l.estArr.toLocaleString()} ARR · Score ${l.score}`,
          onSelect: () => {
            setSelectedLeadId(l.id);
            setRoute('leads');
            setSearchOpen(false);
            setSearchQuery('');
          },
        });
      }
    });

    opportunities.forEach((o) => {
      if (
        o.title.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        o.quote.id.toLowerCase().includes(q) ||
        o.organisationName.toLowerCase().includes(q)
      ) {
        items.push({
          id: `sr-opp-${o.id}`,
          kind: 'Opportunity',
          title: `${o.id} — ${o.title}`,
          subtitle: `${o.organisationName} · ${o.quote.id} · $${o.dealValue.toLocaleString()}`,
          onSelect: () => {
            setSelectedOppId(o.id);
            setRoute('opportunities');
            setSearchOpen(false);
            setSearchQuery('');
          },
        });
      }
    });

    invoices.forEach((inv) => {
      if (
        inv.id.toLowerCase().includes(q) ||
        inv.salesOrderId.toLowerCase().includes(q) ||
        inv.organisationName.toLowerCase().includes(q)
      ) {
        items.push({
          id: `sr-inv-${inv.id}`,
          kind: 'Invoice',
          title: `${inv.id} (${inv.salesOrderId})`,
          subtitle: `${inv.organisationName} · $${inv.grossValue.toLocaleString()}`,
          onSelect: () => {
            setSelectedInvoiceId(inv.id);
            setRoute('orders');
            setSearchOpen(false);
            setSearchQuery('');
          },
        });
      }
    });

    organisations.forEach((org) => {
      if (
        org.name.toLowerCase().includes(q) ||
        org.domain.toLowerCase().includes(q) ||
        org.designatedContact.toLowerCase().includes(q)
      ) {
        items.push({
          id: `sr-org-${org.id}`,
          kind: 'Organisation',
          title: org.name,
          subtitle: `${org.domain} · ${org.designatedContact} (${org.countryCode})`,
          onSelect: () => {
            setSelectedOrgId(org.id);
            setRoute('directory');
            setSearchOpen(false);
            setSearchQuery('');
          },
        });
      }
    });

    return items.slice(0, 8);
  }, [
    searchQuery,
    leads,
    opportunities,
    invoices,
    organisations,
    setSelectedLeadId,
    setSelectedOppId,
    setSelectedInvoiceId,
    setSelectedOrgId,
    setRoute,
  ]);

  const handleNavClick = (id: NavRoute) => {
    setRoute(id);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-inverse-surface/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Fixed Left Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-surface-container-low z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-transform duration-200 lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col overflow-y-auto">
          {/* Brand Logo */}
          <div className="h-16 px-space-lg flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="flex items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-primary rounded"
            >
              {!logoError ? (
                <img
                  alt="Colakin"
                  className="h-8 max-w-[170px] w-auto object-contain shrink-0"
                  src={COLAKIN_LOGO_URL}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center font-display font-extrabold text-base">
                    C
                  </div>
                  <span className="font-display font-extrabold text-xl tracking-tight text-text-primary">
                    Colakin
                  </span>
                </div>
              )}
            </button>
            <button
              type="button"
              className="lg:hidden p-1 rounded text-text-muted hover:text-text-primary"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Operations Nav */}
          <div className="px-space-md pt-space-md">
            <span className="px-space-sm text-[11px] leading-4 tracking-wider uppercase text-text-muted font-bold block mb-space-xs">
              Operations
            </span>
            <nav className="flex flex-col gap-1">
              {OPERATIONS_NAV.map((item) => {
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-space-sm px-space-sm py-2 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 text-left ${
                      active
                        ? 'bg-primary-container text-on-primary-container shadow-sm'
                        : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Governance Nav */}
          <div className="px-space-md pt-space-lg">
            <span className="px-space-sm text-[11px] leading-4 tracking-wider uppercase text-text-muted font-bold block mb-space-xs">
              Governance
            </span>
            <nav className="flex flex-col gap-1">
              {GOVERNANCE_NAV.map((item) => {
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-space-sm px-space-sm py-2 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 text-left ${
                      active
                        ? 'bg-primary-container text-on-primary-container shadow-sm'
                        : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom Pipeline Stage Card */}
        <div className="p-space-md m-space-sm bg-surface-container rounded-xl flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[11px] text-text-muted font-semibold">Pipeline Stage</span>
            <span className="text-[13px] text-on-surface font-semibold font-display">
              Closing Sprint Q3
            </span>
            <span className="text-[11px] text-text-muted tabular-nums mt-0.5">
              Target: $4.2M ARR · 86%
            </span>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-deal-closing shrink-0" title="Closing Sprint Active" />
        </div>
      </aside>

      {/* Main Column */}
      <div className="lg:pl-64 min-w-0">
        {/* Top Fixed Header */}
        <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 bg-surface/85 backdrop-blur-xl z-30 flex items-center justify-between px-space-md lg:px-space-lg shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-3 flex-1 max-w-lg">
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>

            <div className="relative w-full" ref={searchRef}>
              <div className="relative w-full flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-text-muted text-[18px]">
                  search
                </span>
                <input
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  className="w-full pl-9 pr-8 py-1.5 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-text-muted text-[13px] focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
                  placeholder="Search leads, accounts, invoices, ARR..."
                  type="text"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 text-text-muted hover:text-text-primary"
                    aria-label="Clear search"
                  >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                )}
              </div>

              {searchOpen && searchQuery.trim() && (
                <div className="absolute left-0 right-0 mt-1.5 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-border py-1.5 z-50 max-h-80 overflow-y-auto">
                  {searchResults.length === 0 ? (
                    <div className="px-4 py-3 text-[13px] text-text-muted">
                      No matching leads, quotes, invoices, or organisations for "{searchQuery}".
                    </div>
                  ) : (
                    searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={res.onSelect}
                        className="w-full px-4 py-2 text-left hover:bg-surface-container-low flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-text-primary truncate">
                            {res.title}
                          </div>
                          <div className="text-[11px] text-text-muted truncate">{res.subtitle}</div>
                        </div>
                        <span className="text-[11px] font-semibold text-primary shrink-0">
                          {res.kind}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-space-sm lg:gap-space-md shrink-0">
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors relative"
                aria-label="Notifications"
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-error" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-border p-3 z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-surface-border">
                    <span className="font-display font-bold text-[14px] text-text-primary">
                      Alerts & Velocity Triggers ({unreadCount})
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-semibold text-primary hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setRoute(n.targetRoute);
                          setNotifOpen(false);
                        }}
                        className={`p-2.5 rounded-lg text-left transition-colors ${
                          n.unread ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-surface-container-low'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-bold text-text-primary">{n.title}</span>
                          <span className="text-[10px] text-text-muted shrink-0">{n.timeAgo}</span>
                        </div>
                        <p className="text-[11px] text-text-muted mt-0.5 leading-snug">{n.detail}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Help */}
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
              aria-label="Governance Policy & Help"
            >
              <span className="material-symbols-outlined text-[20px]">help</span>
            </button>

            <div className="h-6 w-px bg-surface-container-highest" />

            {/* Profile */}
            <div className="flex items-center gap-space-sm pl-space-xs">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-[13px] font-semibold text-on-surface leading-tight">
                  Alex Morgan
                </span>
                <span className="text-[11px] text-text-muted leading-tight">Manager</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="w-full pt-20 bg-background px-space-md lg:px-space-lg pb-space-xl min-h-screen">
          {children}
        </main>
      </div>

      {/* Policy & Shortcuts Help Modal */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">policy</span>
                <h2 className="font-display text-[18px] font-bold text-text-primary">
                  Colakin Revenue Governance Guide
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-3 text-[13px] text-on-surface-variant">
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="font-semibold text-text-primary">Lead Qualification Gate (Manager+)</div>
                <p className="text-[12px] text-text-muted mt-0.5">
                  Leads require an Agreed Next Commercial Step note and a mandatory first next action before elevation to Qualified Opportunity.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="font-semibold text-text-primary">Statutory Revenue Recognition (BR-PY-03)</div>
                <p className="text-[12px] text-text-muted mt-0.5">
                  Earned revenue is strictly credited upon cleared bank settlement dates. Reversals append permanent compensating SHA-256 audit entries.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="font-semibold text-text-primary">Enterprise Directory RBAC & Deduplication</div>
                <p className="text-[12px] text-text-muted mt-0.5">
                  Multi-organisation contacts preserve GDPR/CCPA consent logs and Manager+ duplicate merge governance.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold hover:bg-primary transition-colors"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 max-w-md"
        >
          <span
            className={`material-symbols-outlined text-[20px] shrink-0 ${
              toast.tone === 'success'
                ? 'text-emerald-400'
                : toast.tone === 'warning'
                ? 'text-deal-closing'
                : toast.tone === 'error'
                ? 'text-red-400'
                : 'text-tertiary-fixed-dim'
            }`}
          >
            {toast.tone === 'success'
              ? 'check_circle'
              : toast.tone === 'warning'
              ? 'warning'
              : toast.tone === 'error'
              ? 'error'
              : 'info'}
          </span>
          <span className="text-[13px] font-medium leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={dismissToast}
            className="text-inverse-on-surface/70 hover:text-inverse-on-surface ml-1 shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}
    </div>
  );
};
