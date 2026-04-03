import React, { useState } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, TrendingUp, Megaphone, Tag, UtensilsCrossed,
  GitBranch, Users, Bell, ShieldCheck, Settings, Activity, LogOut, Menu, X, ListPlus
} from 'lucide-react';
import AdminOverview from './AdminOverview';
import AdminOrders from './AdminOrders';
import AdminProducts from './AdminProducts';
import AdminBranches from './AdminBranches';
import AdminReports from './AdminReports';
import AdminOffers from './AdminOffers';
import AdminAds from './AdminAds';
import AdminCustomers from './AdminCustomers';
import AdminNotifications from './AdminNotifications';
import AdminAdmins from './AdminAdmins';
import AdminSettings from './AdminSettings';
import AdminLogs from './AdminLogs';
import AdminAdditions from './AdminAdditions';

const LOGO_URL = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_69a1fe7774d03ee5868af916/0a74fced6_logo.png";

const NAV_ITEMS = [
  { path: '', label: 'الرئيسية', icon: LayoutDashboard },
  { path: 'orders', label: 'الطلبات', icon: ShoppingBag },
  { path: 'reports', label: 'التقارير', icon: TrendingUp },
  { path: 'ads', label: 'الإعلانات', icon: Megaphone },
  { path: 'offers', label: 'العروض', icon: Tag },
  { path: 'products', label: 'المنتجات', icon: UtensilsCrossed },
  { path: 'additions', label: 'الإضافات العامة', icon: ListPlus },
  { path: 'branches', label: 'الفروع', icon: GitBranch },
  { path: 'customers', label: 'العملاء', icon: Users },
  { path: 'notifications', label: 'الإشعارات', icon: Bell },
  { path: 'admins', label: 'المسؤولون', icon: ShieldCheck },
  { path: 'settings', label: 'الإعدادات', icon: Settings },
  { path: 'logs', label: 'سجل النشاط', icon: Activity },
];

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem('adminAuth');
    navigate('/admin-login');
  };

  return (
    <div
      className="min-h-screen flex admin-panel"
      style={{ direction: 'rtl', background: '#0f0f0f', fontFamily: "'Tajawal', sans-serif" }}
    >
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-20 md:hidden backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:static inset-y-0 right-0 z-30 w-60 flex flex-col transition-transform duration-300 ${
        sidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'
      }`} style={{ background: '#121212', borderLeft: '1px solid #2a2a2a' }}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4" style={{ borderBottom: '1px solid #2a2a2a' }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
            <img src={LOGO_URL} alt="Logo" className="w-7 h-7 object-contain" />
          </div>
          <div>
            <p className="font-extrabold text-white text-sm">لوحة الأدمن</p>
            <p className="text-xs" style={{ color: '#a1a1aa' }}>كبدة وجبن</p>
          </div>
          <button className="mr-auto md:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" style={{ color: '#a1a1aa' }} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.path}
              to={item.path === '' ? '/admin' : `/admin/${item.path}`}
              end={item.path === ''}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 transition-all duration-200 text-sm font-medium ${
                  isActive ? 'text-gray-900' : 'hover:bg-white/5'
                }`
              }
              style={({ isActive }) => isActive
                ? { background: '#F5EB32', color: '#111' }
                : { color: '#a1a1aa' }
              }
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-2 py-4" style={{ borderTop: '1px solid #2a2a2a' }}>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl w-full transition-all duration-200 text-sm font-medium hover:bg-red-500/10"
            style={{ color: '#ef4444' }}
          >
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <div className="px-4 py-3 flex items-center gap-3 md:hidden" style={{ background: '#121212', borderBottom: '1px solid #2a2a2a' }}>
          <button onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5 text-white" />
          </button>
          <span className="font-bold text-white text-sm">لوحة الأدمن</span>
        </div>

        <div className="flex-1 overflow-auto" style={{ background: '#0f0f0f' }}>
          <Routes>
            <Route path="/" element={<AdminOverview />} />
            <Route path="/orders" element={<AdminOrders />} />
            <Route path="/products" element={<AdminProducts />} />
            <Route path="/branches" element={<AdminBranches />} />
            <Route path="/reports" element={<AdminReports />} />
            <Route path="/offers" element={<AdminOffers />} />
            <Route path="/ads" element={<AdminAds />} />
            <Route path="/customers" element={<AdminCustomers />} />
            <Route path="/notifications" element={<AdminNotifications />} />
            <Route path="/admins" element={<AdminAdmins />} />
            <Route path="/settings" element={<AdminSettings />} />
            <Route path="/logs" element={<AdminLogs />} />
            <Route path="/additions" element={<AdminAdditions />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}