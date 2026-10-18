import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useOrgTheme } from '@mhs/shared';
import ErrorBoundary from './components/ErrorBoundary';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PatientsPage from './pages/patients/PatientsPage';
import AppointmentsPage from './pages/appointments/AppointmentsPage';
import BillingPage from './pages/billing/BillingPage';
import LabPage from './pages/lab/LabPage';
import AdmissionsPage from './pages/admissions/AdmissionsPage';
import BirthReportsPage from './pages/birth-reports/BirthReportsPage';
import OperationReportsPage from './pages/operation-reports/OperationReportsPage';
import ConsultationPaymentsPage from './pages/consultation-payments/ConsultationPaymentsPage';
import VaccinationPage from './pages/vaccination/VaccinationPage';
import FacilitiesPage from './pages/facilities/FacilitiesPage';
import HospitalExpensesPage from './pages/hospital-expenses/HospitalExpensesPage';
import WardSupplyPage from './pages/ward-supply/WardSupplyPage';
import RoomsPage from './pages/rooms/RoomsPage';
import LeavesPage from './pages/leaves/LeavesPage';
import PharmacyPage from './pages/pharmacy/PharmacyPage';
import RadiologyPage from './pages/radiology/RadiologyPage';
import SuppliersPage from './pages/suppliers/SuppliersPage';
import InventoryPage from './pages/inventory/InventoryPage';
import HrPage from './pages/hr/HrPage';
import ReportsPage from './pages/reports/ReportsPage';
import SettingsPage from './pages/settings/SettingsPage';
import ClinicalPage from './pages/clinical/ClinicalPage';
import DynamicFormsPage from './pages/dynamic-forms/DynamicFormsPage';
import DynamicFormDesigner from './pages/dynamic-forms/DynamicFormDesigner';
import DynamicFormFiller from './pages/dynamic-forms/DynamicFormFiller';
import BranchesPage from './pages/branches/BranchesPage';
import RBACPage from './pages/rbac/RBACPage';
import AttendancePage from './pages/attendance/AttendancePage';
import PayrollPage from './pages/payroll/PayrollPage';
import PurchaseOrdersPage from './pages/purchase-orders/PurchaseOrdersPage';
import ComplaintsPage from './pages/hr-complaints/ComplaintsPage';
import PoliciesPage from './pages/hr-policies/PoliciesPage';
import DataSharingPage from './pages/data-sharing/DataSharingPage';

export default function App() {
  useOrgTheme('admin_token');
  return (
    <BrowserRouter>
      <ErrorBoundary>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />

        {/* Clinical */}
        <Route path="/patients" element={<PatientsPage />} />
        <Route path="/appointments" element={<AppointmentsPage />} />
        <Route path="/clinical" element={<ClinicalPage />} />
        <Route path="/dynamic-forms" element={<DynamicFormsPage />} />
        <Route path="/dynamic-forms/new" element={<DynamicFormDesigner />} />
        <Route path="/dynamic-forms/:id/edit" element={<DynamicFormDesigner />} />
        <Route path="/dynamic-forms/:id/fill" element={<DynamicFormFiller />} />
        <Route path="/dynamic-forms/:id/view" element={<DynamicFormFiller />} />
        <Route path="/pharmacy" element={<PharmacyPage />} />
        <Route path="/lab" element={<LabPage />} />
        <Route path="/radiology" element={<RadiologyPage />} />
        <Route path="/admissions" element={<AdmissionsPage />} />
        <Route path="/rooms" element={<RoomsPage />} />
        <Route path="/branches" element={<BranchesPage />} />
        <Route path="/rbac" element={<RBACPage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/payroll" element={<PayrollPage />} />
        <Route path="/purchase-orders" element={<PurchaseOrdersPage />} />
        <Route path="/hr-complaints" element={<ComplaintsPage />} />
        <Route path="/hr-policies" element={<PoliciesPage />} />
        <Route path="/data-sharing" element={<DataSharingPage />} />

        {/* Clinical Documentation */}
        <Route path="/birth-reports" element={<BirthReportsPage />} />
        <Route path="/operation-reports" element={<OperationReportsPage />} />
        <Route path="/consultation-payments" element={<ConsultationPaymentsPage />} />
        <Route path="/vaccination" element={<VaccinationPage />} />

        {/* Operations */}
        <Route path="/billing" element={<BillingPage />} />
        <Route path="/facilities" element={<FacilitiesPage />} />
        <Route path="/expenses" element={<HospitalExpensesPage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/ward-supply" element={<WardSupplyPage />} />
        <Route path="/suppliers" element={<SuppliersPage />} />

        {/* HR & Settings */}
        <Route path="/hr" element={<HrPage />} />
        <Route path="/leaves" element={<LeavesPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
