import { useState, useEffect, useCallback } from 'react';
import { getColleges } from '../services/api';
import CollegeTable from '../components/CollegeTable';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../hooks/useToast';

const TABS = [
  { key: 'pending', label: 'Pending', icon: <svg className="w-8 h-8 text-amber-500 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
  { key: 'approved', label: 'Approved', icon: <svg className="w-8 h-8 text-emerald-500 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
  { key: 'rejected', label: 'Rejected', icon: <svg className="w-8 h-8 text-red-500 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
];

export default function CollegeListPage() {
  const [activeTab, setActiveTab] = useState('pending');
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });
  const { addToast } = useToast();

  const fetchColleges = useCallback(async (status) => {
    setLoading(true);
    try {
      const res = await getColleges(status);
      setColleges(res.data.data);
    } catch {
      addToast('Failed to load colleges. Is the backend running?', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  // Load counts for all tabs once
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [p, a, r] = await Promise.all([
          getColleges('pending'),
          getColleges('approved'),
          getColleges('rejected'),
        ]);
        setCounts({
          pending: p.data.count,
          approved: a.data.count,
          rejected: r.data.count,
        });
      } catch { /* silent */ }
    };
    fetchAll();
  }, []);

  useEffect(() => {
    fetchColleges(activeTab);
  }, [activeTab, fetchColleges]);

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">College Registrations</h1>
        <p className="text-slate-500 mt-1 text-sm">
          Review and manage college registration requests submitted via the portal.
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-5 mb-8">
        {TABS.map(({ key, label, icon }) => (
          <div
            key={key}
            onClick={() => setActiveTab(key)}
            className={`cursor-pointer rounded-2xl border p-5 transition-all group ${
              activeTab === key
                ? 'border-indigo-200 bg-indigo-50 shadow-sm'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
                <p className="text-3xl font-bold text-slate-900 mt-1 leading-none">{counts[key] ?? '—'}</p>
              </div>
              <div className={`p-2 rounded-xl transition-colors ${activeTab === key ? 'bg-white' : 'bg-slate-50 group-hover:bg-slate-100'}`}>
                {icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tab Bar */}
      <div className="flex items-center border-b border-slate-200 mb-6 gap-2">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`px-5 py-3 text-sm font-semibold capitalize rounded-t-xl transition-all border-b-2 -mb-px ${
              activeTab === key
                ? 'border-indigo-600 text-indigo-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
            }`}
          >
            {label}
            <span className={`ml-2 text-xs px-2 py-0.5 rounded-full font-bold ${
              activeTab === key ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
            }`}>
              {counts[key] ?? 0}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message={`Loading ${activeTab} colleges...`} />
      ) : (
        <CollegeTable colleges={colleges} />
      )}
    </div>
  );
}
