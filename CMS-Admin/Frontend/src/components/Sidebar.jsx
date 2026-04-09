import { NavLink, useNavigate } from 'react-router-dom';
import { getInitials } from '../utils/logoHelper';

const navItems = [
  {
    to: '/',
    end: true,
    icon: (
      <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ),
    label: 'Colleges',
  },
  {
    to: '/profile',
    end: false,
    icon: (
      <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    label: 'My Profile',
  },
  {
    to: '/help',
    end: false,
    icon: (
      <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    label: 'Help Center',
  },
];

export default function Sidebar({ collapsed, onToggle, profile }) {
  const navigate = useNavigate();
  const initials = getInitials(profile?.name || 'Rajesh Kumar');
  const displayName = profile?.name || 'Dr. Rajesh Kumar';
  const displayRole = profile?.role === 'superadmin' ? 'Super Admin' : (profile?.role || 'Admin');

  return (
    <aside
      className={`
        ${collapsed ? 'w-16' : 'w-64'}
        bg-white text-slate-700 flex flex-col h-screen border-r border-slate-200
        transition-all duration-300 ease-in-out flex-shrink-0 overflow-hidden z-20
      `}
    >
      {/* ── Brand / Toggle button ── */}
      <button
        onClick={onToggle}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="flex items-center gap-3 px-4 py-5 border-b border-slate-100 hover:bg-slate-50 transition-colors w-full text-left focus:outline-none group"
      >
        {/* Logo icon */}
        <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center flex-shrink-0 shadow-sm group-hover:bg-indigo-700 transition-colors">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477-4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>

        {/* Brand text — hidden when collapsed */}
        <div
          className={`overflow-hidden transition-all duration-300 ${collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}
        >
          <h1 className="text-sm font-bold text-slate-900 leading-tight whitespace-nowrap">College ERP</h1>
          <p className="text-xs text-slate-500 whitespace-nowrap">Admin Portal</p>
        </div>

        {/* Collapse arrow indicator */}
        {!collapsed && (
          <svg className="w-4 h-4 text-slate-400 ml-auto flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
        )}
      </button>

      {/* ── Navigation ── */}
      <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-hidden">
        {!collapsed && (
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 mb-4 whitespace-nowrap">
            Navigation
          </p>
        )}

        {navItems.map(({ to, end, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 ${
                collapsed ? 'justify-center' : ''
              } ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-500 font-medium hover:text-slate-900 hover:bg-slate-50'
              }`
            }
          >
            {icon}
            <span
              className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${
                collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
              }`}
            >
              {label}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* ── Bottom Profile Section — click → /profile ── */}
      <div className="border-t border-slate-100 p-3">
        <button
          onClick={() => navigate('/profile')}
          title={collapsed ? displayName : undefined}
          className="flex items-center gap-3 w-full px-2 py-2.5 rounded-xl hover:bg-slate-50 transition-colors group"
        >
          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold flex-shrink-0 group-hover:bg-indigo-200 transition-colors">
            {initials}
          </div>

          {/* Info — hidden when collapsed */}
          <div
            className={`min-w-0 text-left overflow-hidden transition-all duration-300 ${
              collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
            }`}
          >
            <p className="text-xs font-semibold text-slate-900 truncate whitespace-nowrap">{displayName}</p>
            <p className="text-xs text-slate-500 truncate whitespace-nowrap">{displayRole}</p>
          </div>

          {/* Online dot */}
          {!collapsed && (
            <span className="ml-auto w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" title="Online" />
          )}
        </button>
      </div>
    </aside>
  );
}
