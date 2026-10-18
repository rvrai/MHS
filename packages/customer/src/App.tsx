import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useOrgTheme } from '@mhs/shared';
import ErrorBoundary from './components/ErrorBoundary';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import ReportsPage from './pages/ReportsPage';
import AppointmentsPage from './pages/AppointmentsPage';
import BillsPage from './pages/BillsPage';
import FamilyPage from './pages/FamilyPage';
import FacilitiesPage from './pages/FacilitiesPage';
import MedicalHistoryPage from './pages/MedicalHistoryPage';
import ReferralsPage from './pages/ReferralsPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';
import PrivacyPolicy from './pages/legal/PrivacyPolicy';
import TermsOfService from './pages/legal/TermsOfService';
import RefundPolicy from './pages/legal/RefundPolicy';
import CookiePolicy from './pages/legal/CookiePolicy';

export default function App() {
  useOrgTheme('customer_token');
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-md focus:bg-accent focus:text-white focus:outline-none"
        >
          Skip to main content
        </a>

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/bills" element={<BillsPage />} />
          <Route path="/family" element={<FamilyPage />} />
          <Route path="/facilities" element={<FacilitiesPage />} />
          <Route path="/history" element={<MedicalHistoryPage />} />
          <Route path="/referrals" element={<ReferralsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/refunds" element={<RefundPolicy />} />
          <Route path="/cookies" element={<CookiePolicy />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        <CookieConsentBanner />
      </ErrorBoundary>
    </BrowserRouter>
  );
}
