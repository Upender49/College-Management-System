import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getInitials } from '../utils/logoHelper';
import { getColleges } from '../services/api';

const routeTitles = {
  '/': 'College Registrations',
  '/profile': 'My Profile',
};

function timeAgo(dateStr) {
  if (!dateStr) return '—';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

export default function Topbar({ profile }) {
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  const [pendingColleges, setPendingColleges] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  // Fetch pending colleges for notifications
  const fetchPending = () => {
    getColleges('pending')
      .then(res => setPendingColleges(res.data.data))
      .catch(err => console.error('Failed to fetch pending colleges:', err));
  };

  useEffect(() => {
    fetchPending(); // Initial fetch
    const intervalId = setInterval(fetchPending, 30000); // Auto-refresh every 30s
    return () => clearInterval(intervalId);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (collegeId) => {
    setShowDropdown(false);
    navigate(`/colleges/${collegeId}`);
  };

  const title = location.pathname.startsWith('/colleges/')
    ? 'College Details'
    : routeTitles[location.pathname] || 'Dashboard';

  const initials = getInitials(profile?.name || 'Rajesh Kumar');
  const displayName = profile?.name || 'Dr. Rajesh Kumar';
  const displayRole = profile?.role === 'superadmin' ? 'Super Admin' : (profile?.role || 'Admin');

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 gap-4 shadow-sm flex-shrink-0 z-30 relative">
      <div className="flex-1 min-w-0">
        <h2 className="text-lg font-semibold text-gray-800 truncate">{title}</h2>
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Notification bell */}
        <div className="relative" ref={menuRef}>
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            className={`relative p-2 rounded-lg transition-colors ${showDropdown ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {pendingColleges.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[9px] font-bold text-white border-2 border-white shadow-sm">
                {pendingColleges.length > 9 ? '9+' : pendingColleges.length}
              </span>
            )}
          </button>

          {/* Dropdown Panel */}
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fadeSlide origin-top-right">
              <div className="px-4 py-3 bg-slate-50 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-800">Pending Registrations</h3>
                <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">{pendingColleges.length} New</span>
              </div>
              <div className="max-h-[300px] overflow-y-auto">
                {pendingColleges.length > 0 ? (
                  <div className="divide-y divide-gray-50">
                    {pendingColleges.slice(0, 10).map((college) => (
                      <button
                        key={college._id}
                        onClick={() => handleNotificationClick(college._id)}
                        className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors group flex items-start gap-3"
                      >
                        <div className="w-8 h-8 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-500 shrink-0 mt-0.5">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
                            {college.collegeName}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5 truncate">{college.category} • {college.code || 'No Code'}</p>
                          <p className="text-[10px] text-gray-400 mt-1">{timeAgo(college.createdAt)}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-8 text-center">
                    <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3">
                      <span className="text-xl">🎉</span>
                    </div>
                    <p className="text-sm font-medium text-gray-600">All caught up!</p>
                    <p className="text-xs text-gray-400 mt-1">No pending college registrations.</p>
                  </div>
                )}
              </div>
              {pendingColleges.length > 0 && (
                <div className="px-4 py-2 bg-slate-50 border-t border-gray-100 text-center">
                  <button onClick={() => { setShowDropdown(false); navigate('/'); }} className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">View All in Dashboard</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-gray-200" />

        {/* Profile button */}
        <button onClick={() => navigate('/profile')} className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-slate-50 transition-colors group">
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold group-hover:bg-indigo-200 transition-colors">
            {initials}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-semibold text-slate-900 leading-tight">{displayName}</p>
            <p className="text-xs text-slate-500">{displayRole}</p>
          </div>
          <svg className="w-4 h-4 text-slate-400 hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
    </header>
  );
}
