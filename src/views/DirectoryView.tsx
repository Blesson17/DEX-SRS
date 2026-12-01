import React, { useMemo, useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { downloadCsv } from '../utils/exportCsv';
import { OrganisationRecord } from '../types/crm';

type DirectoryTab = 'orgs' | 'contacts' | 'duplicates' | 'privacy';

export const DirectoryView: React.FC = () => {
  const {
    organisations,
    selectedOrgId,
    setSelectedOrgId,
    contacts,
    duplicatePending,
    mergeDuplicateOrg,
    dismissDuplicateAlert,
    createOrganisation,
    addContactToOrg,
    setRoute,
    setSelectedOppId,
    setSelectedLeadId,
    leads,
    showToast,
  } = useCrm();

  const [activeTab, setActiveTab] = useState<DirectoryTab>('orgs');
  const [searchTerm, setSearchTerm] = useState('');
  const [orgTypeFilter, setOrgTypeFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [consentFilter, setConsentFilter] = useState('');
  const [compactRows, setCompactRows] = useState(false);

  // Modals
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [showNewOrgModal, setShowNewOrgModal] = useState(false);
  const [showAddPersonModal, setShowAddPersonModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showFullDossier, setShowFullDossier] = useState(false);

  // New Org Form
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgDomain, setNewOrgDomain] = useState('');
  const [newOrgCountry, setNewOrgCountry] = useState('US');
  const [newOrgRegion, setNewOrgRegion] = useState<OrganisationRecord['region']>('us');
  const [newOrgIndustry, setNewOrgIndustry] = useState('Capital Markets');
  const [newOrgCat, setNewOrgCat] = useState<OrganisationRecord['industryCategory']>('bank');
  const [newOrgContactName, setNewOrgContactName] = useState('');
  const [newOrgContactTitle, setNewOrgContactTitle] = useState('');
  const [newOrgContactEmail, setNewOrgContactEmail] = useState('');

  // Add Person Form
  const [personName, setPersonName] = useState('');
  const [personTitle, setPersonTitle] = useState('');
  const [personEmail, setPersonEmail] = useState('');
  const [personPhone, setPersonPhone] = useState('+1 (212) 555-0162');
  const [personRole, setPersonRole] = useState('Decision Maker');

  const filteredOrgs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return organisations.filter((o) => {
      if (orgTypeFilter && o.industryCategory !== orgTypeFilter) return false;
      if (regionFilter && o.region !== regionFilter) return false;
      if (statusFilter && o.accountStatus !== statusFilter) return false;
      if (consentFilter && o.consentBasis !== consentFilter) return false;
      if (q) {
        const match =
          o.name.toLowerCase().includes(q) ||
          o.domain.toLowerCase().includes(q) ||
          o.designatedContact.toLowerCase().includes(q) ||
          o.location.toLowerCase().includes(q) ||
          o.ein.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [organisations, searchTerm, orgTypeFilter, regionFilter, statusFilter, consentFilter]);

  const selectedOrg =
    organisations.find((o) => o.id === selectedOrgId) || filteredOrgs[0] || organisations[0];

  const orgContacts = useMemo(
    () => contacts.filter((c) => c.organisationId === selectedOrg.id && !c.doNotContact),
    [contacts, selectedOrg.id]
  );

  const visibleContactsList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return contacts.filter((c) => {
      if (activeTab === 'privacy' && !c.doNotContact) return false;
      if (activeTab === 'contacts' && c.doNotContact) return false;
      if (q) {
        return (
          c.name.toLowerCase().includes(q) ||
          c.organisationName.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [contacts, activeTab, searchTerm]);

  const handleExport = () => {
    downloadCsv(
      'colakin-enterprise-directory.csv',
      ['Organisation', 'Domain', 'Country', 'Owner', 'Industry', 'Designated Contact', 'Compliance'],
      filteredOrgs.map((o) => [
        o.name,
        o.domain,
        o.countryCode,
        o.owner,
        o.industry,
        `${o.designatedContact} (${o.designatedTitle})`,
        o.complianceStatus,
      ])
    );
    showToast(`Exported ${filteredOrgs.length} verified organisations to CSV.`, 'success');
  };

  const handleCreateOrgSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgName.trim() || !newOrgDomain.trim() || !newOrgContactName.trim()) return;
    createOrganisation({
      name: newOrgName.trim(),
      domain: newOrgDomain.trim(),
      countryCode: newOrgCountry,
      region: newOrgRegion,
      industry: newOrgIndustry,
      industryCategory: newOrgCat,
      owner: 'Alex Morgan',
      contactName: newOrgContactName.trim(),
      contactTitle: newOrgContactTitle.trim() || 'VP Finance',
      contactEmail: newOrgContactEmail.trim() || `contact@${newOrgDomain.trim()}`,
    });
    setShowNewOrgModal(false);
    setNewOrgName('');
    setNewOrgDomain('');
    setNewOrgContactName('');
    setNewOrgContactTitle('');
    setNewOrgContactEmail('');
  };

  const handleAddPersonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim() || !personEmail.trim()) return;
    addContactToOrg(selectedOrg.id, {
      name: personName.trim(),
      title: personTitle.trim() || 'Director',
      email: personEmail.trim(),
      phone: personPhone,
      roleBadge: personRole,
      consentStatus: 'Explicit GDPR Consent',
    });
    setShowAddPersonModal(false);
    setPersonName('');
    setPersonTitle('');
    setPersonEmail('');
  };

  return (
    <div className="flex flex-col w-full -mt-4">
      {/* Top Context Header Bar */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md lg:p-space-lg mb-space-md flex flex-col gap-space-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-space-xs text-[11px] font-semibold text-text-muted">
            <button
              type="button"
              onClick={() => setRoute('dashboard')}
              className="hover:text-primary"
            >
              Operations
            </button>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span>Directory</span>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="text-text-primary font-semibold">Organisations &amp; Contacts</span>
          </div>

          <div className="flex items-center gap-space-xs text-secondary text-[11px] font-semibold">
            <span className="material-symbols-outlined text-[14px]">verified_user</span>
            <span>Shared Enterprise Directory · System Enforced RBAC</span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md mt-1">
          <div className="flex flex-col">
            <h1 className="font-display text-[26px] lg:text-[32px] leading-tight text-text-primary font-bold tracking-tight">
              Organisation &amp; Contact Directory
            </h1>
            <p className="text-[14px] text-text-muted mt-0.5">
              Centralized relationship master data linking company entities, multi-organisation contact designations, and consent governance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-space-sm shrink-0">
            <button
              type="button"
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-container-low hover:bg-surface-container-high rounded-lg text-text-primary text-[13px] font-semibold transition-all shadow-sm whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px] text-secondary">
                upload_file
              </span>
              <span>Import CSV</span>
              <span className="text-[10px] text-text-muted">2k Max</span>
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-container-low hover:bg-surface-container-high rounded-lg text-text-primary text-[13px] font-semibold transition-all shadow-sm whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px] text-text-muted">
                download
              </span>
              <span>Export</span>
              <span className="text-[10px] text-text-muted">50k Cap</span>
            </button>

            {duplicatePending && (
              <button
                type="button"
                onClick={() => setShowMergeModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-deal-closing/20 hover:bg-deal-closing/30 text-on-surface rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[18px] text-tertiary">
                  call_merge
                </span>
                <span>Merge Duplicates (1)</span>
                <span className="text-[10px] uppercase font-bold text-tertiary tracking-wider pl-0.5">
                  Mgr+
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowNewOrgModal(true)}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-primary-container hover:bg-primary text-on-primary rounded-lg text-[13px] font-semibold shadow-sm transition-all whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>New Organisation / Contact</span>
            </button>
          </div>
        </div>
      </div>

      {/* View Switcher Tabs & Master Search Filters Bar */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md mb-space-md flex flex-col gap-space-sm">
        <div className="flex flex-wrap items-center justify-between gap-space-md">
          <div className="flex items-center gap-space-xs flex-wrap">
            {[
              { id: 'orgs' as const, label: 'All Organisations', count: 43 + organisations.length },
              {
                id: 'contacts' as const,
                label: 'All Contacts',
                count: 173 + contacts.filter((c) => !c.doNotContact).length,
              },
              {
                id: 'duplicates' as const,
                label: 'Duplicate Triage',
                count: duplicatePending ? 1 : 0,
              },
              {
                id: 'privacy' as const,
                label: 'Do Not Contact / Privacy',
                count: contacts.filter((c) => c.doNotContact).length,
              },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-primary-container text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      active ? 'text-on-primary/90' : 'text-text-muted'
                    }`}
                  >
                    ({tab.count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden xl:flex items-center gap-space-md text-[12px] text-text-muted">
            <span>
              KYC/Tax Confirmed: <strong className="text-text-primary tabular-nums">94.2%</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Consent Active (GDPR/CCPA):{' '}
              <strong className="text-text-primary tabular-nums">100%</strong>
            </span>
          </div>
        </div>

        {/* Filter Control Toolbar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-space-sm pt-space-xs">
          <div className="md:col-span-4 relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
              search
            </span>
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface-container-low rounded-lg pl-9 pr-3 py-1.5 text-[12px] text-text-primary placeholder:text-text-muted outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all"
              placeholder="Filter by company name, normalized domain, contact, city or tax ID..."
              type="text"
            />
          </div>

          <div className="md:col-span-2 relative">
            <select
              value={orgTypeFilter}
              onChange={(e) => setOrgTypeFilter(e.target.value)}
              className="w-full appearance-none bg-surface-container-low hover:bg-surface-container rounded-lg pl-3 pr-8 py-1.5 text-[12px] text-text-primary outline-none cursor-pointer"
            >
              <option value="">Org Type: All Categories</option>
              <option value="bank">Financial Institution / Bank</option>
              <option value="tech">Healthcare SaaS &amp; Cloud</option>
              <option value="enterprise">Global Enterprise</option>
              <option value="regulator">Regulatory &amp; Compliance</option>
            </select>
            <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-outline text-[16px] pointer-events-none">
              expand_more
            </span>
          </div>

          <div className="md:col-span-2 relative">
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="w-full appearance-none bg-surface-container-low hover:bg-surface-container rounded-lg pl-3 pr-8 py-1.5 text-[12px] text-text-primary outline-none cursor-pointer"
            >
              <option value="">Region: Global (All)</option>
              <option value="us">US - North America</option>
              <option value="uk">UK &amp; Crown Terr.</option>
              <option value="eu">EU / EEA Jurisdictions</option>
              <option value="apac">APAC Tier 1</option>
            </select>
            <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-outline text-[16px] pointer-events-none">
              expand_more
            </span>
          </div>

          <div className="md:col-span-2 relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full appearance-none bg-surface-container-low hover:bg-surface-container rounded-lg pl-3 pr-8 py-1.5 text-[12px] text-text-primary outline-none cursor-pointer"
            >
              <option value="">Status: Active &amp; Pipeline</option>
              <option value="prospect">Prospect</option>
              <option value="customer">Active Customer</option>
              <option value="dormant">Former / Dormant</option>
            </select>
            <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-outline text-[16px] pointer-events-none">
              expand_more
            </span>
          </div>

          <div className="md:col-span-2 relative">
            <select
              value={consentFilter}
              onChange={(e) => setConsentFilter(e.target.value)}
              className="w-full appearance-none bg-surface-container-low hover:bg-surface-container rounded-lg pl-3 pr-8 py-1.5 text-[12px] text-text-primary outline-none cursor-pointer"
            >
              <option value="">Consent: All Bases</option>
              <option value="consent">Explicit GDPR Consent</option>
              <option value="legitimate">Legitimate Interest</option>
              <option value="inbound">Direct Inbound RFP</option>
            </select>
            <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-outline text-[16px] pointer-events-none">
              expand_more
            </span>
          </div>
        </div>
      </div>

      {/* Main Master-Detail Work Surface */}
      <div className="grid grid-cols-12 gap-gutter items-start">
        {/* LEFT TABLE (8 cols) */}
        <div className="col-span-12 xl:col-span-8 flex flex-col bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
          <div className="px-space-md py-space-sm bg-surface-container-low flex items-center justify-between">
            <div className="flex items-center gap-space-xs text-[13px] text-text-primary font-bold">
              <span className="material-symbols-outlined text-[18px] text-primary">domain</span>
              <span>
                {activeTab === 'orgs'
                  ? 'Corporate Entities & Designated Representatives'
                  : activeTab === 'contacts'
                  ? 'Verified Enterprise Stakeholders'
                  : activeTab === 'duplicates'
                  ? 'Duplicate Entity Triage Queue'
                  : 'Privacy Suppressed & Opt-Out Registry'}
              </span>
              <span className="text-[12px] text-text-muted font-normal">
                (
                {activeTab === 'orgs'
                  ? `${filteredOrgs.length} matching`
                  : activeTab === 'duplicates'
                  ? duplicatePending
                    ? '1 candidate'
                    : '0 pending'
                  : `${visibleContactsList.length} contacts`}
                )
              </span>
            </div>
            <div className="flex items-center gap-space-xs text-text-muted">
              <button
                type="button"
                onClick={() => setCompactRows((p) => !p)}
                title="Density Switcher"
                className={`p-1 rounded ${
                  compactRows ? 'bg-primary/10 text-primary' : 'hover:bg-surface-container text-outline'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">density_medium</span>
              </button>
            </div>
          </div>

          {activeTab === 'orgs' && (
            <div className="overflow-x-auto">
              {filteredOrgs.length === 0 ? (
                <div className="p-10 text-center flex flex-col items-center gap-3">
                  <span className="material-symbols-outlined text-[36px] text-text-muted">
                    search_off
                  </span>
                  <div className="text-[14px] font-semibold text-text-primary">
                    No organisations match your active filters
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setOrgTypeFilter('');
                      setRegionFilter('');
                      setStatusFilter('');
                      setConsentFilter('');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-primary-container text-on-primary text-[12px] font-semibold"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <table className="w-full text-left text-[12px] border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low/70 text-text-muted text-[11px] tracking-wider uppercase">
                      <th className="py-2.5 px-3">Organisation &amp; Domain</th>
                      <th className="py-2.5 px-3">Owner / Pod</th>
                      <th className="py-2.5 px-3">Industry Tier</th>
                      <th className="py-2.5 px-3">Designated Contact</th>
                      <th className="py-2.5 px-3">People RBAC</th>
                      <th className="py-2.5 px-3">Pipeline Intel</th>
                      <th className="py-2.5 px-3">Compliance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container-low">
                    {filteredOrgs.map((org) => {
                      const selected = org.id === selectedOrg.id;
                      return (
                        <tr
                          key={org.id}
                          onClick={() => setSelectedOrgId(org.id)}
                          className={`transition-colors cursor-pointer group ${
                            selected
                              ? 'bg-primary/5 hover:bg-primary/10'
                              : 'hover:bg-surface-container-low'
                          }`}
                        >
                          <td className={`${compactRows ? 'py-2' : 'py-3'} px-3`}>
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`w-8 h-8 rounded flex items-center justify-center font-bold text-[12px] shadow-sm shrink-0 ${org.avatarBg}`}
                              >
                                {org.initials}
                              </div>
                              <div className="flex flex-col min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-display text-[14px] text-text-primary font-bold group-hover:text-primary transition-colors leading-tight truncate">
                                    {org.name}
                                  </span>
                                  <span className="text-[10px] text-text-muted font-bold">
                                    {org.countryCode}
                                  </span>
                                </div>
                                <span className="text-[11px] text-secondary flex items-center gap-0.5 leading-none mt-0.5">
                                  {org.domain}
                                  <span className="material-symbols-outlined text-[11px]">
                                    arrow_outward
                                  </span>
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className={`${compactRows ? 'py-2' : 'py-3'} px-3`}>
                            <div className="flex flex-col">
                              <span className="text-[13px] text-text-primary font-medium">
                                {org.owner}
                              </span>
                              <span className="text-[11px] text-text-muted">{org.pod}</span>
                            </div>
                          </td>

                          <td className={`${compactRows ? 'py-2' : 'py-3'} px-3`}>
                            <div className="flex flex-col">
                              <span className="text-[12px] text-text-primary font-semibold">
                                {org.industry}
                              </span>
                              <span className="text-[11px] text-text-muted">
                                {org.industryTier}
                              </span>
                            </div>
                          </td>

                          <td className={`${compactRows ? 'py-2' : 'py-3'} px-3`}>
                            <div className="flex flex-col">
                              <span className="text-[13px] text-text-primary font-medium">
                                {org.designatedContact}
                              </span>
                              <span className="text-[11px] text-secondary">
                                {org.designatedTitle}
                              </span>
                            </div>
                          </td>

                          <td className={`${compactRows ? 'py-2' : 'py-3'} px-3`}>
                            <div className="flex items-center gap-1 whitespace-nowrap">
                              <span className="font-bold text-[11px] text-text-primary tabular-nums">
                                {org.totalContacts} contacts
                              </span>
                              <span className="text-[10px] text-text-muted tabular-nums">
                                ({org.visibleContacts} visible)
                              </span>
                            </div>
                          </td>

                          <td className={`${compactRows ? 'py-2' : 'py-3'} px-3`}>
                            <div className="flex flex-col gap-0.5 text-[11px]">
                              <span
                                className={`font-semibold ${
                                  org.hasHotLead ? 'text-tertiary' : 'text-text-primary'
                                }`}
                              >
                                {org.pipelineSummaryTop}
                              </span>
                              <span className="text-primary font-medium tabular-nums">
                                {org.pipelineSummaryBottom}
                              </span>
                            </div>
                          </td>

                          <td className={`${compactRows ? 'py-2' : 'py-3'} px-3`}>
                            <div
                              className={`flex items-center gap-1 whitespace-nowrap ${
                                org.complianceVerified ? 'text-primary' : 'text-outline'
                              }`}
                            >
                              <span
                                className={`material-symbols-outlined text-[16px] ${
                                  org.complianceVerified ? 'material-symbols-filled' : ''
                                }`}
                              >
                                {org.complianceVerified ? 'check_circle' : 'pending'}
                              </span>
                              <span className="text-[11px] font-semibold">
                                {org.complianceStatus}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {(activeTab === 'contacts' || activeTab === 'privacy') && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px] border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/70 text-text-muted text-[11px] tracking-wider uppercase">
                    <th className="py-2.5 px-3">Contact</th>
                    <th className="py-2.5 px-3">Organisation</th>
                    <th className="py-2.5 px-3">Designation</th>
                    <th className="py-2.5 px-3">Email &amp; Phone</th>
                    <th className="py-2.5 px-3">Consent / Privacy Governance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-low">
                  {visibleContactsList.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedOrgId(c.organisationId)}
                      className="hover:bg-surface-container-low cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[11px]">
                            {c.initials}
                          </div>
                          <div>
                            <div className="font-bold text-text-primary">{c.name}</div>
                            <div className="text-[11px] text-text-muted">{c.title}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-medium text-text-primary">
                        {c.organisationName}
                      </td>
                      <td className="py-3 px-3 text-secondary font-semibold">{c.roleBadge}</td>
                      <td className="py-3 px-3">
                        <div>{c.email}</div>
                        <div className="text-[11px] text-text-muted tabular-nums">{c.phone}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`text-[11px] font-semibold ${
                            c.doNotContact ? 'text-error' : 'text-emerald-700'
                          }`}
                        >
                          {c.consentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'duplicates' && (
            <div className="p-space-lg">
              {duplicatePending ? (
                <div className="bg-tertiary-fixed/25 rounded-xl p-space-md flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-tertiary font-display font-bold text-[17px]">
                      <span className="material-symbols-outlined">warning</span>
                      <span>98% Normalized Entity Match Detected</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMergeModal(true)}
                      className="px-4 py-2 rounded-lg bg-deal-closing text-text-primary font-bold text-[13px]"
                    >
                      Review &amp; Merge Entities
                    </button>
                  </div>
                  <p className="text-[13px] text-on-surface">
                    <strong>Apex Global Clearing LLC</strong> shares EIN prefix and domain routing with{' '}
                    <strong>Apex Financial Group</strong>. Merging consolidates 2 subsidiary contacts and prevents duplicate quote issuance.
                  </p>
                </div>
              ) : (
                <div className="p-8 text-center text-[13px] text-text-muted">
                  Zero duplicate entity candidates remaining in triage queue.
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="px-space-md py-space-sm bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-space-sm text-[12px] text-text-muted">
            <div className="flex items-center gap-2">
              <span>
                Showing <strong>1 - {filteredOrgs.length}</strong> of{' '}
                <strong>{43 + organisations.length}</strong> Organisations
              </span>
              <span>·</span>
              <span className="text-secondary font-medium">
                Role-based Access Filtering enforced for Manager View
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL (4 cols): Duplicate Alert & Selected Entity Dossier */}
        <div className="col-span-12 xl:col-span-4 flex flex-col gap-space-md">
          {duplicatePending && (
            <div className="bg-tertiary-fixed/30 rounded-xl p-space-md flex flex-col gap-space-xs shadow-sm">
              <div className="flex items-start justify-between gap-space-sm">
                <div className="flex items-center gap-2 text-tertiary font-display text-[17px] font-bold">
                  <span className="material-symbols-outlined text-[20px]">warning</span>
                  <span>Duplicate Candidate Detected</span>
                </div>
                <span className="text-[11px] font-bold text-on-tertiary-fixed">98% Match</span>
              </div>
              <p className="text-[12px] text-on-surface leading-relaxed">
                Normalized name match: <strong>Apex Global Clearing LLC</strong> (Created 2d ago by SDR Team) appears to be an unlinked subsidiary.
              </p>
              <div className="flex items-center gap-space-sm mt-1">
                <button
                  type="button"
                  onClick={() => setShowMergeModal(true)}
                  className="px-3 py-1.5 bg-deal-closing text-text-primary text-[12px] font-bold rounded-lg hover:bg-deal-closing/90 transition-all flex items-center gap-1 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[16px]">call_merge</span>
                  <span>Initiate Entity Merge</span>
                </button>
                <button
                  type="button"
                  onClick={dismissDuplicateAlert}
                  className="px-2.5 py-1.5 text-text-muted hover:text-text-primary text-[12px] font-semibold"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Selected Entity Dossier Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="p-space-md bg-surface-container-low flex flex-col gap-space-sm">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-space-sm">
                  <div className="w-12 h-12 rounded-lg bg-primary-container text-on-primary flex items-center justify-center font-bold text-[20px] shadow-md shrink-0">
                    {selectedOrg.initials}
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="font-display text-[20px] text-text-primary font-bold leading-tight">
                        {selectedOrg.name}
                      </span>
                      {selectedOrg.verifiedLegal && (
                        <span
                          className="material-symbols-outlined material-symbols-filled text-primary text-[18px]"
                          title="Enterprise Verified Legal Entity"
                        >
                          verified
                        </span>
                      )}
                    </div>
                    <span className="text-[12px] text-text-muted">
                      Legal: {selectedOrg.legalName}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFullDossier(true)}
                  title="Open Full Screen Dossier"
                  className="p-1 hover:bg-surface-container rounded text-outline hover:text-text-primary"
                >
                  <span className="material-symbols-outlined text-[20px]">open_in_new</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-text-muted">
                <span className="text-primary font-semibold">{selectedOrg.tierBadge}</span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-0.5">
                  <span className="material-symbols-outlined text-[13px]">location_on</span>
                  {selectedOrg.location}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{selectedOrg.ein}</span>
              </div>
            </div>

            {/* Entity Structure & Compliance */}
            <div className="p-space-md flex flex-col gap-space-sm bg-surface-container-lowest">
              <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                Entity Structure &amp; Compliance (FR-ORG-005)
              </span>
              <div className="grid grid-cols-2 gap-space-sm text-[12px] bg-surface-container-low p-space-sm rounded-lg">
                <div className="flex flex-col">
                  <span className="text-text-muted text-[11px]">Primary Billing Address</span>
                  <span className="text-text-primary font-medium mt-0.5">
                    {selectedOrg.billingAddressLine1}
                  </span>
                  <span className="text-text-muted">{selectedOrg.billingAddressLine2}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-text-muted text-[11px]">Tax Status / Reg PO</span>
                  <span className="text-primary font-semibold mt-0.5 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">task_alt</span>
                    {selectedOrg.taxStatus}
                  </span>
                  <span className="text-text-muted">{selectedOrg.paymentTerms}</span>
                </div>
              </div>
            </div>

            {/* Associated Stakeholders */}
            <div className="p-space-md flex flex-col gap-space-sm bg-surface-container-lowest">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                    Associated Stakeholders
                  </span>
                  <span className="text-primary font-bold text-[11px] tabular-nums">
                    ({orgContacts.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddPersonModal(true)}
                  className="text-secondary hover:text-primary text-[11px] font-semibold flex items-center gap-0.5"
                >
                  <span className="material-symbols-outlined text-[14px]">person_add</span>
                  <span>Add Person</span>
                </button>
              </div>

              {orgContacts.map((person) => (
                <div
                  key={person.id}
                  className="p-space-sm bg-surface-container-low hover:bg-surface-container transition-all rounded-lg flex flex-col gap-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 ${
                          person.isPrimary
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-variant text-on-surface-variant'
                        }`}
                      >
                        {person.initials}
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display text-[14px] text-text-primary font-bold">
                            {person.name}
                          </span>
                          {person.isPrimary && (
                            <span className="text-[10px] text-primary font-bold">· Primary</span>
                          )}
                        </div>
                        <span className="text-[12px] text-secondary">{person.title}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-text-muted shrink-0">
                      {person.roleBadge}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] pt-1 text-text-muted">
                    <div className="flex items-center gap-1 text-text-primary">
                      <span className="material-symbols-outlined text-[14px] text-primary">
                        mail
                      </span>
                      <span>{person.email}</span>
                    </div>
                    <div className="flex items-center gap-1 text-text-primary tabular-nums">
                      <span className="material-symbols-outlined text-[14px] text-primary">
                        call
                      </span>
                      <span>{person.phone}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[11px]">
                    <span className="text-primary flex items-center gap-1 font-semibold">
                      <span className="material-symbols-outlined text-[14px]">security</span>
                      {person.consentStatus}
                    </span>
                    {person.otherEntitiesCount > 0 && (
                      <span className="text-text-muted">
                        Role in: {person.otherEntitiesCount} other entities
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Connected Commercial Records */}
            <div className="p-space-md flex flex-col gap-space-sm bg-surface-container-low">
              <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                Connected Commercial Records
              </span>
              <div className="flex flex-col gap-space-xs">
                {selectedOrg.connectedOpp && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOppId(selectedOrg.connectedOpp!.id);
                      setRoute('opportunities');
                    }}
                    className="p-2.5 bg-surface-container-lowest hover:bg-surface-bright rounded-lg flex items-center justify-between transition-colors shadow-sm text-left"
                  >
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[18px]">
                        trending_up
                      </span>
                      <div className="flex flex-col">
                        <span className="text-[13px] text-text-primary font-bold font-mono">
                          {selectedOrg.connectedOpp.id}
                        </span>
                        <span className="text-[12px] text-text-muted">
                          {selectedOrg.connectedOpp.title}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-display text-[15px] text-text-primary font-bold tabular-nums">
                        {selectedOrg.connectedOpp.amount}
                      </span>
                      <span className="block text-[11px] text-tertiary font-semibold">
                        {selectedOrg.connectedOpp.stageLabel}
                      </span>
                    </div>
                  </button>
                )}

                {selectedOrg.connectedLead && (
                  <button
                    type="button"
                    onClick={() => {
                      const matched = leads.find((l) => l.organisationId === selectedOrg.id);
                      if (matched) setSelectedLeadId(matched.id);
                      setRoute('leads');
                    }}
                    className="p-2.5 bg-surface-container-lowest hover:bg-surface-bright rounded-lg flex items-center justify-between transition-colors shadow-sm text-left"
                  >
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-deal-closing text-[18px]">
                        local_fire_department
                      </span>
                      <div className="flex flex-col">
                        <span className="text-[13px] text-text-primary font-bold">
                          {selectedOrg.connectedLead.title}
                        </span>
                        <span className="text-[12px] text-text-muted">
                          {selectedOrg.connectedLead.scoreLabel}
                        </span>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-text-primary">
                      {selectedOrg.connectedLead.stageBadge}
                    </span>
                  </button>
                )}

                {selectedOrg.connectedQuote && (
                  <button
                    type="button"
                    onClick={() => setRoute('opportunities')}
                    className="p-2.5 bg-surface-container-lowest hover:bg-surface-bright rounded-lg flex items-center justify-between transition-colors shadow-sm text-left"
                  >
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-secondary text-[18px]">
                        receipt_long
                      </span>
                      <div className="flex flex-col">
                        <span className="text-[13px] text-text-primary font-bold">
                          {selectedOrg.connectedQuote.id}
                        </span>
                        <span className="text-[12px] text-text-muted">
                          {selectedOrg.connectedQuote.subtitle}
                        </span>
                      </div>
                    </div>
                    <span className="text-[11px] text-primary font-semibold">
                      {selectedOrg.connectedQuote.statusLabel}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Drawer Action Footer */}
            <div className="p-space-md bg-surface-container-lowest flex items-center justify-between gap-space-sm">
              <button
                type="button"
                onClick={() => setShowFullDossier(true)}
                className="flex-1 py-2 px-3 bg-primary-container hover:bg-primary text-on-primary text-[13px] font-semibold rounded-lg text-center transition-all shadow-sm"
              >
                View Complete Dossier
              </button>
              <button
                type="button"
                onClick={() =>
                  showToast(`NDA & GDPR renewal packet queued for ${selectedOrg.name}.`, 'success')
                }
                title="Send Legal NDA / Consent Doc"
                className="p-2 hover:bg-surface-container rounded-lg text-outline hover:text-text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">mail</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Merge Duplicates Modal */}
      {showMergeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-xl p-space-lg flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[18px] font-bold text-text-primary">
                Initiate Entity Merge (Manager+ Governance)
              </h3>
              <button
                type="button"
                onClick={() => setShowMergeModal(false)}
                className="p-1 text-text-muted hover:text-text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[12px]">
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                <div className="text-[10px] uppercase font-bold text-primary">
                  Primary Surviving Entity
                </div>
                <div className="font-bold text-text-primary text-[14px] mt-1">
                  Apex Financial Group
                </div>
                <div className="text-text-muted">Domain: apexfinancial.com</div>
                <div className="text-text-muted">EIN: US-9482103 · 6 Contacts</div>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="text-[10px] uppercase font-bold text-tertiary">
                  Duplicate Subsidiary Candidate
                </div>
                <div className="font-bold text-text-primary text-[14px] mt-1">
                  Apex Global Clearing LLC
                </div>
                <div className="text-text-muted">Domain: apexclearing.com</div>
                <div className="text-text-muted">Created 2d ago · 2 Contacts</div>
              </div>
            </div>
            <p className="text-[12px] text-text-muted">
              Executing merge consolidates 2 subsidiary contacts into Apex Financial Group and writes an immutable governance record.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowMergeModal(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  mergeDuplicateOrg();
                  setShowMergeModal(false);
                }}
                className="px-4 py-2 rounded-lg bg-deal-closing text-text-primary text-[13px] font-bold"
              >
                Confirm &amp; Merge Entities
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Organisation Modal */}
      {showNewOrgModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleCreateOrgSubmit}
            className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[18px] font-bold text-text-primary">
                Register New Organisation &amp; Primary Contact
              </h3>
              <button
                type="button"
                onClick={() => setShowNewOrgModal(false)}
                className="p-1 text-text-muted hover:text-text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="text-[12px] font-semibold block mb-1">Organisation Name *</label>
                <input
                  required
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  placeholder="e.g. Nordic Sovereign Trust"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
                />
              </div>
              <div>
                <label className="text-[12px] font-semibold block mb-1">Normalized Domain *</label>
                <input
                  required
                  value={newOrgDomain}
                  onChange={(e) => setNewOrgDomain(e.target.value)}
                  placeholder="nordictrust.se"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
                />
              </div>
              <div>
                <label className="text-[12px] font-semibold block mb-1">Country / Region</label>
                <div className="flex gap-2">
                  <input
                    value={newOrgCountry}
                    onChange={(e) => setNewOrgCountry(e.target.value)}
                    maxLength={2}
                    className="w-16 px-2 py-2 bg-surface-container-low rounded-lg text-[13px] uppercase font-mono"
                  />
                  <select
                    value={newOrgRegion}
                    onChange={(e) =>
                      setNewOrgRegion(e.target.value as OrganisationRecord['region'])
                    }
                    className="flex-1 px-2 py-2 bg-surface-container-low rounded-lg text-[13px]"
                  >
                    <option value="us">US</option>
                    <option value="uk">UK</option>
                    <option value="eu">EU / EEA</option>
                    <option value="apac">APAC</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[12px] font-semibold block mb-1">Industry Category</label>
                <select
                  value={newOrgCat}
                  onChange={(e) => {
                    const cat = e.target.value as OrganisationRecord['industryCategory'];
                    setNewOrgCat(cat);
                    setNewOrgIndustry(
                      cat === 'bank'
                        ? 'Capital Markets'
                        : cat === 'tech'
                        ? 'Healthcare SaaS'
                        : 'Global Enterprise'
                    );
                  }}
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
                >
                  <option value="bank">Financial Institution / Bank</option>
                  <option value="tech">Healthcare SaaS &amp; Cloud</option>
                  <option value="enterprise">Global Enterprise</option>
                  <option value="regulator">Regulatory &amp; Compliance</option>
                </select>
              </div>
              <div>
                <label className="text-[12px] font-semibold block mb-1">Primary Contact *</label>
                <input
                  required
                  value={newOrgContactName}
                  onChange={(e) => setNewOrgContactName(e.target.value)}
                  placeholder="Astrid Lindqvist"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
                />
              </div>
              <div>
                <label className="text-[12px] font-semibold block mb-1">Title</label>
                <input
                  value={newOrgContactTitle}
                  onChange={(e) => setNewOrgContactTitle(e.target.value)}
                  placeholder="Head of Treasury"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
                />
              </div>
              <div>
                <label className="text-[12px] font-semibold block mb-1">Contact Email</label>
                <input
                  type="email"
                  value={newOrgContactEmail}
                  onChange={(e) => setNewOrgContactEmail(e.target.value)}
                  placeholder="a.lindqvist@nordictrust.se"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewOrgModal(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold"
              >
                Save Organisation
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Person Modal */}
      {showAddPersonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleAddPersonSubmit}
            className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-md p-space-lg flex flex-col gap-4"
          >
            <h3 className="font-display text-[18px] font-bold text-text-primary">
              Add Stakeholder to {selectedOrg.name}
            </h3>
            <div className="flex flex-col gap-3">
              <input
                required
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="Full Name *"
                className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
              />
              <input
                value={personTitle}
                onChange={(e) => setPersonTitle(e.target.value)}
                placeholder="Job Title (e.g. VP Legal)"
                className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
              />
              <input
                required
                type="email"
                value={personEmail}
                onChange={(e) => setPersonEmail(e.target.value)}
                placeholder="Work Email *"
                className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
              />
              <input
                value={personPhone}
                onChange={(e) => setPersonPhone(e.target.value)}
                placeholder="Direct Phone"
                className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
              />
              <select
                value={personRole}
                onChange={(e) => setPersonRole(e.target.value)}
                className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-[13px]"
              >
                <option>Decision Maker</option>
                <option>Technical Evaluator</option>
                <option>Executive Sponsor</option>
                <option>Procurement Signatory</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddPersonModal(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold"
              >
                Link Stakeholder
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Import CSV Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-md p-space-lg flex flex-col gap-4">
            <h3 className="font-display text-[18px] font-bold text-text-primary">
              Import Organisations &amp; Contacts (CSV)
            </h3>
            <p className="text-[12px] text-text-muted">
              Maximum batch limit: 2,000 rows per upload. Domain normalization and duplicate detection run automatically prior to commit.
            </p>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => {
                if (e.target.files?.length) {
                  showToast(
                    `Validated "${e.target.files[0].name}" — zero schema errors detected.`,
                    'success'
                  );
                  setShowImportModal(false);
                }
              }}
              className="text-[12px] file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary-container file:text-on-primary file:font-semibold"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Entity Dossier Modal */}
      {showFullDossier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-2xl w-full max-w-2xl p-space-lg flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <div>
                <h3 className="font-display text-[20px] font-bold text-text-primary">
                  {selectedOrg.name} — Enterprise Master Dossier
                </h3>
                <p className="text-[12px] text-text-muted">
                  {selectedOrg.legalName} · {selectedOrg.ein}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFullDossier(false)}
                className="p-1 text-text-muted hover:text-text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-[12px] bg-surface-container-low p-4 rounded-lg">
              <div>
                <span className="text-text-muted block">Account Owner</span>
                <span className="font-bold text-text-primary">
                  {selectedOrg.owner} ({selectedOrg.pod})
                </span>
              </div>
              <div>
                <span className="text-text-muted block">Billing &amp; Tax Governance</span>
                <span className="font-bold text-primary">
                  {selectedOrg.taxStatus} · {selectedOrg.paymentTerms}
                </span>
              </div>
              <div>
                <span className="text-text-muted block">Registered Address</span>
                <span className="text-text-primary">
                  {selectedOrg.billingAddressLine1}, {selectedOrg.billingAddressLine2}
                </span>
              </div>
              <div>
                <span className="text-text-muted block">Primary Domain</span>
                <span className="font-mono text-secondary">{selectedOrg.domain}</span>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowFullDossier(false)}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
