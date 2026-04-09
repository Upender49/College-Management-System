import { useState, useEffect } from 'react';
import { getAdminProfile, getAdminLogs } from '../services/api';
import { getInitials } from '../utils/logoHelper';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../hooks/useToast';

const TABS = ['Basic Info', 'Activity Logs'];

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
}

function timeAgo(dateStr) {
  if (!dateStr) return '—';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Maps DB action → display config for portal-level activity feed
const ACTION_MAP = {
  CREATED:       { icon: '🏫', label: 'College Created',  cls: 'bg-blue-50 border-blue-200 text-blue-800' },
  APPROVED:      { icon: '✅', label: 'Approved',         cls: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
  REJECTED:      { icon: '❌', label: 'Rejected',         cls: 'bg-red-50 border-red-200 text-red-800' },
  ADMIN_CREATED: { icon: '🔑', label: 'Admin Created',    cls: 'bg-indigo-50 border-indigo-200 text-indigo-800' },
};

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('Basic Info');
  const [profile, setProfile] = useState(null);
  const [logs, setLogs] = useState([]);
  const [profileLoading, setProfileLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    getAdminProfile()
      .then((r) => setProfile(r.data.data))
      .catch(() => addToast('Failed to load profile.', 'error'))
      .finally(() => setProfileLoading(false));
  }, []);

  useEffect(() => {
    if (activeTab !== 'Activity Logs') return;
    setLogsLoading(true);
    getAdminLogs()
      .then((r) => setLogs(r.data.data))
      .catch(() => addToast('Failed to load activity logs.', 'error'))
      .finally(() => setLogsLoading(false));
  }, [activeTab]);

  if (profileLoading) return <LoadingSpinner message="Loading profile..." />;

  const initials = getInitials(profile?.name || '');
  const roleName = profile?.role === 'superadmin' ? 'Super Admin' : (profile?.role || 'Admin');

  return (
    <div className="max-w-3xl mx-auto space-y-5">

      {/* ── Hero card ── */}
      <div className="bg-gradient-to-br from-indigo-600 to-indigo-900 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm border-2 border-white/30 flex items-center justify-center text-3xl font-bold text-white shadow-inner flex-shrink-0">
            {initials}
          </div>
          <div>
            <h1 className="text-2xl font-bold leading-tight">{profile?.name}</h1>
            <p className="text-indigo-200 text-sm mt-0.5">{profile?.email}</p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-semibold">
                ⚡ {roleName}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-400/30 text-emerald-100 text-xs font-semibold">
                🟢 Online
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tabbed card ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-200">
          {TABS.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-1 px-6 py-4 text-sm font-semibold transition-all ${
                activeTab === tab
                  ? 'border-b-2 border-indigo-600 text-indigo-700 bg-indigo-50/50'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}>
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6">

          {/* ── Basic Info ── */}
          {activeTab === 'Basic Info' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { icon: '👤', label: 'Full Name',     value: profile?.name },
                  { icon: '📧', label: 'Email Address', value: profile?.email },
                  { icon: '🛡️', label: 'Role',          value: roleName },
                  { icon: '📅', label: 'Member Since',  value: formatDate(profile?.createdAt) },
                ].map(({ icon, label, value }) => (
                  <div key={label} className="p-5 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{icon}</span>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 mt-1">{value}</p>
                  </div>
                ))}
              </div>

              {/* Permissions */}
              <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wide mb-3">🔐 Permissions</p>
                <div className="grid grid-cols-2 gap-2">
                  {['View College Registrations', 'Approve / Reject Colleges', 'Create College Admins',
                    'View Activity Logs', 'Manage Portal Settings', 'Access All Modules'].map((p) => (
                    <div key={p} className="flex items-center gap-2 text-sm text-indigo-800">
                      <svg className="w-4 h-4 text-indigo-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      {p}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Activity Logs — 100% from backend DB ── */}
          {activeTab === 'Activity Logs' && (
            logsLoading
              ? <LoadingSpinner message="Loading activity logs..." />
              : logs.length === 0
                ? (
                  <div className="flex flex-col items-center py-12 text-slate-400 gap-2">
                    <span className="text-4xl mb-2">📋</span>
                    <p className="text-sm font-semibold text-slate-600">No activity recorded yet.</p>
                    <p className="text-xs">Approve or reject colleges to see logs here.</p>
                  </div>
                )
                : (
                  <div className="space-y-4">
                    <p className="text-xs font-medium text-slate-400 mb-4 uppercase tracking-wider">
                      Showing <span className="font-bold text-slate-600">{logs.length}</span> real activities from DB
                    </p>
                    {logs.map((log, i) => {
                      const cfg = ACTION_MAP[log.action] || {
                        icon: '📋', label: log.action, cls: 'bg-slate-50 border-slate-200 text-slate-700'
                      };
                      return (
                        <div key={i} className={`flex items-start gap-4 p-4 rounded-xl border ${cfg.cls}`}>
                          <span className="text-xl flex-shrink-0 mt-0.5">{cfg.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-semibold">{cfg.label}</p>
                              {log.collegeName && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-black/10 font-medium">
                                  {log.collegeName}
                                </span>
                              )}
                            </div>
                            {log.message && <p className="text-xs mt-0.5 opacity-80 leading-relaxed">{log.message}</p>}
                          </div>
                          <time className="text-xs opacity-60 flex-shrink-0 whitespace-nowrap">
                            {timeAgo(log.timestamp)}
                          </time>
                        </div>
                      );
                    })}
                  </div>
                )
          )}
        </div>
      </div>
    </div>
  );
}
