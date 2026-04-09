import { useState, useEffect } from 'react';
import { getHelpQueries } from '../services/api';

function timeAgo(dateStr) {
  if (!dateStr) return '—';
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

export default function HelpPage() {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHelpQueries()
      .then((res) => {
        setQueries(res.data.data);
      })
      .catch((err) => console.error('Failed to fetch help queries', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="animate-spin w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8">
      {/* ── Page Header ── */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">Help Center</h1>
        <p className="text-sm text-slate-500 mt-1">Review and resolve college queries.</p>
      </div>

      {/* ── Queries Table ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-800">Recent Queries</h2>
          <span className="text-xs font-semibold text-indigo-700 bg-indigo-100 px-2.5 py-1 rounded-full">
            {queries.length} Total
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold border-b border-slate-200 uppercase">
              <tr>
                <th className="px-6 py-4">College Name</th>
                <th className="px-6 py-4">Query Title</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {queries.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-500 h-64">
                    <div className="flex flex-col items-center justify-center h-full">
                      <span className="text-4xl mb-3">💬</span>
                      <p className="text-sm font-medium">No help queries found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                queries.map((q) => (
                  <tr key={q._id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900 truncate max-w-[250px]">{q.collegeName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{q.queryTitle}</div>
                      <div className="text-xs text-slate-400 mt-0.5 max-w-sm truncate" title={q.description}>
                        {q.description}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {q.status === 'Resolved' ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
                          Resolved
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-100">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5"></span>
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-500 text-xs">
                      {new Date(q.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                      <div className="text-[10px] text-slate-400 mt-0.5">{timeAgo(q.createdAt)}</div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
