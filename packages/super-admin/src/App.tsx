import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import DrawerLayout from './components/layout/DrawerLayout';
import LoginPage from './pages/LoginPage';
import PortalSelector from './pages/PortalSelector';
import DashboardPage from './pages/DashboardPage';
import OrganisationsPage from './pages/OrganisationsPage';
import CreateOrgPage from './pages/CreateOrgPage';
import EditOrgPage from './pages/EditOrgPage';
import FeatureControlPage from './pages/FeatureControlPage';
import HealthPage from './pages/HealthPage';
import DynamicFormsPage from './pages/DynamicFormsPage';
import FormDesignerPage from './pages/FormDesignerPage';
import FormFillerPage from './pages/FormFillerPage';
import InteractionsPage from './pages/InteractionsPage';
import TemplatesPage from './pages/TemplatesPage';
import TemplateBuilder from './pages/TemplateBuilder';
import PageBuilder from './pages/PageBuilder';
import PageTemplatesPage from './pages/PageTemplatesPage';

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
      <Routes>
        <Route path="/portals" element={<PortalSelector />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<Navigate to="/portals" replace />} />
        <Route element={<DrawerLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/organisations" element={<OrganisationsPage />} />
          <Route path="/organisations/new" element={<CreateOrgPage />} />
          <Route path="/organisations/:id/edit" element={<EditOrgPage />} />
          <Route path="/organisations/:id/features" element={<FeatureControlPage />} />
          <Route path="/health" element={<HealthPage />} />
          <Route path="/forms" element={<DynamicFormsPage />} />
          <Route path="/forms/new" element={<FormDesignerPage />} />
          <Route path="/forms/:id/edit" element={<FormDesignerPage />} />
          <Route path="/forms/:id/fill" element={<FormFillerPage />} />
          <Route path="/templates" element={<PageTemplatesPage />} />
          <Route path="/templates/new" element={<PageBuilder />} />
          <Route path="/templates/:id/edit" element={<PageBuilder />} />
          <Route path="/report-templates" element={<TemplatesPage />} />
          <Route path="/report-templates/new" element={<TemplateBuilder />} />
          <Route path="/report-templates/:id/edit" element={<TemplateBuilder />} />
          <Route path="/interactions" element={<InteractionsPage />} />
        </Route>
      </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}