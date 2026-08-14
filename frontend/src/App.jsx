import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppShell from './components/layout/AppShell';
import Dashboard from './pages/Dashboard';
import QuoteList from './pages/QuoteList';
import QuoteBuilder from './pages/QuoteBuilder';
import ClientsPage from './pages/ClientsPage';
import ProductsPage from './pages/ProductsPage';
import ClientForm from './pages/ClientForm';
import ProductForm from './pages/ProductForm';
import Users from './pages/Users';
import ApprovePage from './pages/ApprovePage';
import SettingsLayout from './pages/settings/SettingsLayout';
import CompanySettings from './pages/settings/CompanySettings';
import QuoteDefaults from './pages/settings/QuoteDefaults';
import AppearanceSettings from './pages/settings/AppearanceSettings';
import SequenceSettings from './pages/settings/SequenceSettings';
import TemplateSettings from './pages/settings/TemplateSettings';
import BackupSettings from './pages/settings/BackupSettings';
import useThemeStore from './store/themeStore';
import Login from './pages/Login';
import KeyExpired from './pages/KeyExpired';
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  const applyTheme = useThemeStore(s => s.applyTheme);

  useEffect(() => {
    applyTheme();
  }, [applyTheme]);

  return (
    <>
      <Toaster position="top-right" />
      <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/key-expired" element={<KeyExpired />} />

        {/* Protected Application Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/quotes" element={<QuoteList />} />
            <Route path="/quotes/new" element={<QuoteBuilder />} />
            <Route path="/quotes/:id" element={<QuoteBuilder />} />
            
            <Route path="/clients" element={<ClientsPage />} />
            <Route path="/clients/new" element={<ClientForm />} />
            <Route path="/clients/:id" element={<ClientForm />} />
            
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/new" element={<ProductForm />} />
            <Route path="/products/:id" element={<ProductForm />} />
            <Route path="/users" element={<Users />} />
            <Route path="/approve" element={<ApprovePage />} />
            
            <Route path="/settings" element={<SettingsLayout />}>
              <Route index element={<CompanySettings />} />
              <Route path="company"  element={<CompanySettings />} />
              <Route path="defaults" element={<QuoteDefaults />} />
              <Route path="appearance" element={<AppearanceSettings />} />
              <Route path="sequence" element={<SequenceSettings />} />
              <Route path="template" element={<TemplateSettings />} />
              <Route path="backup" element={<BackupSettings />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
    </>
  );
}

