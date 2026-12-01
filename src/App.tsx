import React, { Suspense, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { SecureAuthProvider } from "./components/auth/SecureAuthProvider";
import { SubscriptionProvider } from "./contexts/SubscriptionContext";
import { Toaster } from "@/components/ui/toaster";
import Navbar from "./components/Navbar";
import Loading from "./components/ui/Loading";
import MaintenanceGate from "@/components/auth/MaintenanceGate";
import { ContentSecurityPolicy } from "@/components/admin/security/ContentSecurityPolicy";
import { sessionManager } from "@/utils/sessionManager";
import { RequireTermsAcceptance } from "@/components/auth/RequireTermsAcceptance";
import { DiagnosticsPanel } from "@/components/diagnostics/DiagnosticsPanel";
import Maintenance from './pages/Maintenance';
import { lazyWithRetry as lazy } from '@/utils/lazyWithRetry';

// Critical route - load immediately for homepage
const Index = lazy(() => import('./pages/Index'));

// High priority routes - likely to be accessed from homepage
const About = lazy(() => import('./pages/About'));
const ServicesAndPrices = lazy(() => import('./pages/ServicesAndPrices'));
const ContactUs = lazy(() => import('./pages/ContactUs'));

// Medium priority routes - split into smaller chunks
const Testimonials = lazy(() => import('./pages/Testimonials'));
const Subscription = lazy(() => import('./pages/Subscription'));
const Schedule = lazy(() => import('./pages/Schedule'));
const FAQ = lazy(() => import('./pages/FAQ'));
const Checkout = lazy(() => import('./pages/Checkout'));
const CheckoutSuccess = lazy(() => import('./pages/CheckoutSuccess'));
const CheckoutError = lazy(() => import('./pages/CheckoutError'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Auth routes - only load when needed
const CustomerLogin = lazy(() => import('./pages/auth/CustomerLogin'));
const CustomerRegister = lazy(() => import('./pages/auth/CustomerRegister'));
const EmployeeLogin = lazy(() => import('./pages/auth/EmployeeLogin'));
const AdminLogin = lazy(() => import('./pages/auth/AdminLogin'));
const SecureAuth = lazy(() => import('./pages/auth/SecureAuth'));

// Dashboard routes - heavy components, only load when authenticated
const CustomerDashboard = lazy(() => import('./pages/customer/Dashboard'));
const CustomerBilling = lazy(() => import('./pages/customer/Billing'));
const CustomerReferrals = lazy(() => import('./pages/customer/Referrals'));
const EmployeeDashboard = lazy(() => import('./pages/employee/Dashboard'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));

// Admin pages - group related functionality
const AdminEmployees = lazy(() => import('./pages/admin/Employees'));
const AdminCustomers = lazy(() => import('./pages/admin/Customers'));
const AdminPricing = lazy(() => import('./pages/admin/Pricing'));
const AdminSchedules = lazy(() => import('./pages/admin/Schedules'));
const AdminSettings = lazy(() => import('./pages/admin/Settings'));
const AdminReports = lazy(() => import('./pages/admin/Reports'));
const AdminProperties = lazy(() => import('./pages/admin/Properties'));
const AdminServiceLogs = lazy(() => import('./pages/admin/ServiceLogs'));
const AdminGpsTracking = lazy(() => import('./pages/admin/GpsTracking'));
const AdminFleet = lazy(() => import('./pages/admin/Fleet'));
const AdminAnalytics = lazy(() => import('./pages/admin/Analytics'));
const AdminNotifications = lazy(() => import('./pages/admin/Notifications'));
const AdminKnowledgeBase = lazy(() => import('./pages/admin/KnowledgeBase'));
const AdminSupportTickets = lazy(() => import('./pages/admin/SupportTickets'));
const AdminOrders = lazy(() => import('./pages/admin/Orders'));
const AdminSubscriptions = lazy(() => import('./pages/admin/Subscriptions'));
const AdminAuditLogs = lazy(() => import('./pages/admin/AuditLogs'));
const AdminApiDocs = lazy(() => import('./pages/admin/ApiDocs'));
const AdminServiceIntegrityReports = lazy(() => import('./pages/admin/ServiceIntegrityReports'));
const AdminIoTSensors = lazy(() => import('./pages/admin/IoTSensors'));
const Documentation = lazy(() => import('./pages/Documentation'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const TrashCanCleaningCincinnati = lazy(() => import('./pages/TrashCanCleaningCincinnati'));
const QuoteSuccess = lazy(() => import('./pages/QuoteSuccess'));
const HOA = lazy(() => import('./pages/niche/HOA'));
const Airbnb = lazy(() => import('./pages/niche/Airbnb'));
const Seniors = lazy(() => import('./pages/niche/Seniors'));

// Module-level QueryClient prevents re-instantiation across renders and avoids hook issues
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
      retry: 1,
      networkMode: 'online',
    },
  },
});

const App = () => {

  useEffect(() => {
    // Initialize session management and security monitoring
    sessionManager.initializeSession();

    // Cleanup on app unmount
    return () => {
      sessionManager.endSession();
    };
  }, []);

  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SecureAuthProvider>
            <SubscriptionProvider>
          <MaintenanceGate>
            <div className="min-h-screen bg-background">
              <ContentSecurityPolicy />
              <Navbar />
              <Suspense fallback={<Loading fullscreen={true} size="large" message="Loading application..." />}>
                <main id="main-content">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Index />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/trash-can-cleaning-cincinnati" element={<TrashCanCleaningCincinnati />} />
                  <Route path="/testimonials" element={<Testimonials />} />
                  <Route path="/schedule" element={<Schedule />} />
                  <Route path="/faq" element={<FAQ />} />
                  <Route path="/contact" element={<ContactUs />} />
                  <Route path="/checkout" element={<RequireTermsAcceptance><Checkout /></RequireTermsAcceptance>} />
                  <Route path="/checkout/success" element={<RequireTermsAcceptance><CheckoutSuccess /></RequireTermsAcceptance>} />
                  <Route path="/checkout/error" element={<CheckoutError />} />
                  <Route path="/checkout/cancel" element={<CheckoutError />} />
                  <Route path="/quote/success" element={<RequireTermsAcceptance><QuoteSuccess /></RequireTermsAcceptance>} />

                  {/* Niche landing pages (SEO + targeted conversion) */}
                  <Route path="/hoa" element={<HOA />} />
                  <Route path="/airbnb-str" element={<Airbnb />} />
                  <Route path="/seniors" element={<Seniors />} />

                  {/* Maintenance */}
                  <Route path="/maintenance" element={<Maintenance />} />
                  
                  {/* Terms */}
                  <Route path="/terms" element={<TermsPage />} />

                  {/* NDA-Protected Routes - all pricing information requires terms acceptance */}
                  <Route element={<RequireTermsAcceptance />}>
                    <Route path="/services-and-prices" element={<ServicesAndPrices />} />
                    <Route path="/subscription" element={<Subscription />} />
                  </Route>

                  {/* Auth Routes */}
                  <Route path="/auth" element={<SecureAuth />} />
                  <Route path="/customer/login" element={<CustomerLogin />} />
                  <Route path="/customer/register" element={<CustomerRegister />} />
                  <Route path="/customer/dashboard" element={<CustomerDashboard />} />
                  <Route path="/customer/billing" element={<CustomerBilling />} />
                  <Route path="/customer/referrals" element={<CustomerReferrals />} />
                  <Route path="/employee/login" element={<EmployeeLogin />} />
                  <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
                  <Route path="/admin/login" element={<AdminLogin />} />
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  
                  {/* Admin Routes */}
                  <Route path="/admin/employees" element={<AdminEmployees />} />
                  <Route path="/admin/customers" element={<AdminCustomers />} />
                  <Route path="/admin/pricing" element={<AdminPricing />} />
                  <Route path="/admin/schedules" element={<AdminSchedules />} />
                  <Route path="/admin/settings" element={<AdminSettings />} />
                  <Route path="/admin/reports" element={<AdminReports />} />
                  <Route path="/admin/properties" element={<AdminProperties />} />
                  <Route path="/admin/service-logs" element={<AdminServiceLogs />} />
                  <Route path="/admin/gps-tracking" element={<AdminGpsTracking />} />
                  <Route path="/admin/fleet" element={<AdminFleet />} />
                  <Route path="/admin/advanced-analytics" element={<AdminAnalytics />} />
                  <Route path="/admin/notifications" element={<AdminNotifications />} />
                  <Route path="/admin/knowledge-base" element={<AdminKnowledgeBase />} />
                  <Route path="/admin/support-tickets" element={<AdminSupportTickets />} />
                  <Route path="/admin/orders" element={<AdminOrders />} />
                  <Route path="/admin/subscriptions" element={<AdminSubscriptions />} />
                  <Route path="/admin/audit-logs" element={<AdminAuditLogs />} />
                  <Route path="/admin/api-docs" element={<AdminApiDocs />} />
                  <Route path="/admin/service-integrity" element={<AdminServiceIntegrityReports />} />
                  <Route path="/admin/iot-sensors" element={<AdminIoTSensors />} />
                  <Route path="/documentation" element={<Documentation />} />
                  
                  <Route path="*" element={<NotFound />} />
                </Routes>
                </main>
              </Suspense>
              <Toaster />
              <DiagnosticsPanel />
            </div>
          </MaintenanceGate>
            </SubscriptionProvider>
          </SecureAuthProvider>
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
};

export default App;
