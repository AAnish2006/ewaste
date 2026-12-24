import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  ClipboardCheck,
  Inbox,
  LayoutDashboard,
  Package,
  Settings,
  ShieldCheck,
  Store,
  Truck,
  UserCircle,
  Users,
  Wallet,
} from 'lucide-react';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { ToastStack } from './components/common/UI';
import { CustomerLayout } from './components/layout/CustomerLayout';
import { DashboardLayout } from './components/layout/DashboardLayout';

// Customer Pages
import { CustomerHomePage } from './pages/customer/CustomerHomePage';
import { CreateListingPage } from './pages/customer/CreateListingPage';
import { CollectorsPage } from './pages/customer/CollectorsPage';
import { QuotationComparisonPage } from './pages/customer/QuotationComparisonPage';
import { PickupSchedulingPage } from './pages/customer/PickupSchedulingPage';
import { PickupTrackingPage } from './pages/customer/PickupTrackingPage';
import { CustomerDashboardPage } from './pages/customer/CustomerDashboardPage';

// Sourcer / Collector Pages
import { SourcerOverviewPage } from './pages/sourcer/SourcerOverviewPage';
import { IncomingRequestsPage } from './pages/sourcer/IncomingRequestsPage';
import { PickupManagementPage } from './pages/sourcer/PickupManagementPage';
import { EarningsPage } from './pages/sourcer/EarningsPage';
import { PartnerProfilePage } from './pages/sourcer/PartnerProfilePage';

// Recycler Pages
import {
  RecyclerBulkListingsPage,
  RecyclerIncomingPage,
  RecyclerOverviewPage,
  RecyclerSuppliersPage,
} from './pages/recycler/RecyclerDashboardPages';

// Admin Pages
import {
  AdminAnalyticsPage,
  AdminConfigPage,
  AdminMarketplacePage,
  AdminOverviewPage,
  AdminUsersPage,
  AdminVerificationPage,
} from './pages/admin/AdminDashboardPages';

const AppRoutes: React.FC = () => {
  const { toasts, dismissToast, sourcers, activeSourcerId, recyclers, activeRecyclerId } =
    useMarketplace();
  const activeSourcer = sourcers.find((s) => s.id === activeSourcerId) ?? sourcers[0];
  const activeRecycler = recyclers.find((r) => r.id === activeRecyclerId) ?? recyclers[0];

  return (
    <>
      <Routes>
        {/* Customer Experience */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<CustomerHomePage />} />
          <Route path="/sell" element={<CreateListingPage />} />
          <Route path="/collectors" element={<CollectorsPage />} />
          <Route path="/quotations/:listingId" element={<QuotationComparisonPage />} />
          <Route path="/schedule/:listingId/:quotationId" element={<PickupSchedulingPage />} />
          <Route path="/track" element={<PickupTrackingPage />} />
          <Route path="/track/:pickupId" element={<PickupTrackingPage />} />
          <Route path="/dashboard" element={<CustomerDashboardPage />} />
        </Route>

        {/* Sourcer / Collector Portal */}
        <Route
          path="/sourcer"
          element={
            <DashboardLayout
              portalLabel="Collector Partner Portal"
              accountName={activeSourcer.businessName}
              accountMeta={`${activeSourcer.area}, ${activeSourcer.city}`}
              navItems={[
                { to: '/sourcer', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
                { to: '/sourcer/requests', label: 'Incoming Requests', icon: <Inbox className="w-4 h-4" /> },
                { to: '/sourcer/pickups', label: 'Pickup Management', icon: <Truck className="w-4 h-4" /> },
                { to: '/sourcer/earnings', label: 'Earnings', icon: <Wallet className="w-4 h-4" /> },
                { to: '/sourcer/profile', label: 'Partner Profile', icon: <UserCircle className="w-4 h-4" /> },
              ]}
            />
          }
        >
          <Route index element={<SourcerOverviewPage />} />
          <Route path="requests" element={<IncomingRequestsPage />} />
          <Route path="pickups" element={<PickupManagementPage />} />
          <Route path="earnings" element={<EarningsPage />} />
          <Route path="profile" element={<PartnerProfilePage />} />
        </Route>

        {/* Recycler B2B Dashboard */}
        <Route
          path="/recycler"
          element={
            <DashboardLayout
              portalLabel="Recycler B2B Dashboard"
              accountName={activeRecycler.companyName}
              accountMeta={`${activeRecycler.city} · Demo Ref`}
              navItems={[
                { to: '/recycler', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
                { to: '/recycler/lots', label: 'Bulk Listings', icon: <Package className="w-4 h-4" /> },
                { to: '/recycler/suppliers', label: 'Suppliers & History', icon: <Building2 className="w-4 h-4" /> },
                { to: '/recycler/incoming', label: 'Incoming Materials', icon: <ClipboardCheck className="w-4 h-4" /> },
                { to: '/recycler/analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
              ]}
            />
          }
        >
          <Route index element={<RecyclerOverviewPage />} />
          <Route path="lots" element={<RecyclerBulkListingsPage />} />
          <Route path="suppliers" element={<RecyclerSuppliersPage />} />
          <Route path="incoming" element={<RecyclerIncomingPage />} />
          <Route path="analytics" element={<AdminAnalyticsPage />} />
        </Route>

        {/* Admin Enterprise Dashboard */}
        <Route
          path="/admin"
          element={
            <DashboardLayout
              portalLabel="Admin Control Console"
              accountName="Platform Operations"
              accountMeta="All 5 pilot cities"
              navItems={[
                { to: '/admin', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
                { to: '/admin/users', label: 'User Management', icon: <Users className="w-4 h-4" /> },
                { to: '/admin/verification', label: 'Partner Verification', icon: <ShieldCheck className="w-4 h-4" /> },
                { to: '/admin/marketplace', label: 'Marketplace Ops', icon: <Store className="w-4 h-4" /> },
                { to: '/admin/analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
                { to: '/admin/config', label: 'Configuration', icon: <Settings className="w-4 h-4" /> },
              ]}
            />
          }
        >
          <Route index element={<AdminOverviewPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="verification" element={<AdminVerificationPage />} />
          <Route path="marketplace" element={<AdminMarketplacePage />} />
          <Route path="analytics" element={<AdminAnalyticsPage />} />
          <Route path="config" element={<AdminConfigPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  );
};

export default function App() {
  return (
    <MarketplaceProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </MarketplaceProvider>
  );
}
