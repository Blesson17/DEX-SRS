import React, { useEffect } from 'react';
import { CrmProvider, useCrm } from './context/CrmContext';
import { ShellLayout } from './components/ShellLayout';
import { DashboardView } from './views/DashboardView';
import { LeadQualificationView } from './views/LeadQualificationView';
import { OpportunityQuoteView } from './views/OpportunityQuoteView';
import { InvoiceAuditView } from './views/InvoiceAuditView';
import { DirectoryView } from './views/DirectoryView';
import { ActivityReportsView } from './views/ActivityReportsView';
import { AuditTrailView } from './views/AuditTrailView';

const ActiveScreen: React.FC = () => {
  const { route } = useCrm();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route]);

  switch (route) {
    case 'dashboard':
      return <DashboardView />;
    case 'leads':
      return <LeadQualificationView />;
    case 'opportunities':
      return <OpportunityQuoteView />;
    case 'orders':
      return <InvoiceAuditView />;
    case 'directory':
      return <DirectoryView />;
    case 'reports':
    case 'analytics':
      return <ActivityReportsView />;
    case 'audit-trail':
      return <AuditTrailView />;
    default:
      return <DashboardView />;
  }
};

export default function App() {
  return (
    <CrmProvider>
      <ShellLayout>
        <ActiveScreen />
      </ShellLayout>
    </CrmProvider>
  );
}
