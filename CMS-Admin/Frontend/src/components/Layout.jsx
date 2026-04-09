import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { getAdminProfile } from '../services/api';

export default function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [profile, setProfile] = useState(null);
  const location = useLocation();

  const isPublicRoute = location.pathname === '/college-registration';

  // Fetch profile once — shared between Sidebar + Topbar
  useEffect(() => {
    if (isPublicRoute) return; // Don't fetch admin profile on public routes

    getAdminProfile()
      .then((res) => setProfile(res.data.data))
      .catch(() => {
        // Fallback to mock if backend unreachable
        setProfile({ name: 'Dr. Rajesh Kumar', email: 'admin@collegeerp.in', role: 'superadmin' });
      });
  }, []);

  if (isPublicRoute) {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((prev) => !prev)}
        profile={profile}
      />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Topbar profile={profile} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
