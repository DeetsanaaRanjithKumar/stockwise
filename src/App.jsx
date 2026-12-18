import { useEffect } from 'react';
import { supabase } from './lib/supabaseClient';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login'; import Signup from './pages/Signup'; import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard'; import Products from './pages/Products'; import StockManagement from './pages/StockManagement';
import Categories from './pages/Categories'; import Suppliers from './pages/Suppliers'; import Purchases from './pages/Purchases';
import Sales from './pages/Sales'; import Customers from './pages/Customers'; import Reports from './pages/Reports';
import Notifications from './pages/Notifications'; import Profile from './pages/Profile'; import Settings from './pages/Settings';
export default function App() {
  useEffect(() => {
  supabase.from('user_data').select('*').then(({ data, error }) => {
    console.log('Supabase test:', error ? `${error.code} - ${error.message}` : `connected, rows: ${data.length}`);
  });
}, []);
  return <Routes>
    <Route path="/login" element={<Login />} /><Route path="/signup" element={<Signup />} /><Route path="/forgot-password" element={<ForgotPassword />} />
    <Route element={<ProtectedRoute />}>
      <Route index element={<Dashboard />} /><Route path="products" element={<Products />} /><Route path="stock" element={<StockManagement />} />
      <Route path="categories" element={<Categories />} /><Route path="suppliers" element={<Suppliers />} /><Route path="purchases" element={<Purchases />} />
      <Route path="sales" element={<Sales />} /><Route path="customers" element={<Customers />} /><Route path="reports" element={<Reports />} />
      <Route path="notifications" element={<Notifications />} /><Route path="profile" element={<Profile />} /><Route path="settings" element={<Settings />} />
    </Route><Route path="*" element={<Navigate to="/" replace />} /></Routes>;
}
