import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useOrgTheme } from '@mhs/shared';
import ErrorBoundary from './components/ErrorBoundary';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AttendancePage from './pages/AttendancePage';
import LeavePage from './pages/LeavePage';
import ReimbursementPage from './pages/ReimbursementPage';
import ProfilePage from './pages/ProfilePage';
import PatientsPage from './pages/PatientsPage';
import VisitsPage from './pages/VisitsPage';
import DynamicFormFiller from './pages/DynamicFormFiller';
import ApprovalQueuePage from './pages/ApprovalQueuePage';
import BirthReportsPage from './pages/BirthReportsPage';
import OperationReportsPage from './pages/OperationReportsPage';
import ConsultationPaymentsPage from './pages/ConsultationPaymentsPage';
import PharmacyInventoryPage from './pages/PharmacyInventoryPage';
import BedOccupancyPage from './pages/BedOccupancyPage';
import ComparisonPage from './pages/ComparisonPage';
import MedicalHistoryPage from './pages/MedicalHistoryPage';

export default function App() {
  useOrgTheme('staff_token');
  return (
    <BrowserRouter>
      <ErrorBoundary>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/leaves" element={<LeavePage />} />
        <Route path="/reimbursements" element={<ReimbursementPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/patients" element={<PatientsPage />} />
        <Route path="/visits" element={<VisitsPage />} />
        <Route path="/forms" element={<DynamicFormFiller />} />
        <Route path="/approvals" element={<ApprovalQueuePage />} />
        <Route path="/birth-reports" element={<BirthReportsPage />} />
        <Route path="/operation-reports" element={<OperationReportsPage />} />
        <Route path="/consultation-payments" element={<ConsultationPaymentsPage />} />
        <Route path="/pharmacy-inventory" element={<PharmacyInventoryPage />} />
        <Route path="/bed-occupancy" element={<BedOccupancyPage />} />
        <Route path="/compare" element={<ComparisonPage />} />
        <Route path="/medical-history" element={<MedicalHistoryPage />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
