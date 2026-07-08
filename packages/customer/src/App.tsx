import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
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

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/appointments" element={<AppointmentsPage />} />
        <Route path="/family" element={<FamilyPage />} />
        <Route path="/bills" element={<BillsPage />} />
        <Route path="/facilities" element={<FacilitiesPage />} />
        <Route path="/history" element={<MedicalHistoryPage />} />
        <Route path="/referrals" element={<ReferralsPage />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}