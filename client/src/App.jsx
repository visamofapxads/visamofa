import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { SiteProvider } from './context/SiteContext';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';

// Eagerly load main entry pages for fast FCP
import HomePage from './pages/HomePage';
import VerifyVisaPage from './pages/VerifyVisaPage';

// Code-split secondary & admin pages
const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage'));
const StatisticsPage = lazy(() => import('./pages/StatisticsPage'));
const ReviewsPage = lazy(() => import('./pages/ReviewsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminVisasPage = lazy(() => import('./pages/admin/AdminVisasPage'));
const AdminBulkImportPage = lazy(() => import('./pages/admin/AdminBulkImportPage'));
const AdminMessagesPage = lazy(() => import('./pages/admin/AdminMessagesPage'));
const AdminCmsPage = lazy(() => import('./pages/admin/AdminCmsPage'));
const AdminSeoPage = lazy(() => import('./pages/admin/AdminSeoPage'));
const AdminLogsPage = lazy(() => import('./pages/admin/AdminLogsPage'));

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-7 w-7 animate-spin text-brand-blue" />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SiteProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/verify" element={<VerifyVisaPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/statistics" element={<StatisticsPage />} />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsPage />} />

                {/* Admin Routes */}
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                <Route path="/admin/visas" element={<AdminVisasPage />} />
                <Route path="/admin/bulk-import" element={<AdminBulkImportPage />} />
                <Route path="/admin/messages" element={<AdminMessagesPage />} />
                <Route path="/admin/cms" element={<AdminCmsPage />} />
                <Route path="/admin/seo" element={<AdminSeoPage />} />
                <Route path="/admin/logs" element={<AdminLogsPage />} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </SiteProvider>
    </ErrorBoundary>
  );
}
