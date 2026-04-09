import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import CollegeLogo from './CollegeLogo';

export default function CollegeTable({ colleges = [] }) {
  const navigate = useNavigate();

  if (!colleges.length) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100">
          <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <p className="text-slate-700 font-semibold text-lg">No colleges found</p>
        <p className="text-sm text-slate-400 mt-1">There are no colleges in this category yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">#</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">College</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Code</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">NAAC</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {colleges.map((college, idx) => (
              <tr
                key={college._id}
                className="hover:bg-slate-50 transition-colors group cursor-pointer"
                onClick={() => navigate(`/colleges/${college._id}`)}
              >
                <td className="px-6 py-5 text-slate-400 text-xs font-medium">{idx + 1}</td>
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    {/* Real logo from assets */}
                    <CollegeLogo college={college} size="md" />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 leading-tight truncate max-w-[200px] group-hover:text-indigo-600 transition-colors">
                        {college.collegeName}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[200px]">{college.affiliatedTo}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold tracking-wide whitespace-nowrap border border-slate-200">
                    {college.category}
                  </span>
                </td>
                <td className="px-6 py-5">
                  <span className="font-mono text-xs bg-slate-50 text-slate-600 px-2 py-1 rounded border border-slate-100">
                    {college.code || '—'}
                  </span>
                </td>
                <td className="px-6 py-5 text-slate-700 font-semibold text-xs">
                  {college.naacGrade || '—'}
                </td>
                <td className="px-6 py-5">
                  <StatusBadge status={college.status} />
                </td>
                <td className="px-6 py-5 text-right">
                  <button
                    onClick={(e) => { e.stopPropagation(); navigate(`/colleges/${college._id}`); }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-indigo-600 border border-slate-200 text-xs font-semibold hover:bg-slate-50 transition-colors shadow-sm"
                  >
                    View
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-6 py-4 border-t border-slate-100 bg-slate-50">
        <p className="text-xs text-slate-500">
          Showing <span className="font-semibold text-slate-900">{colleges.length}</span> colleges
        </p>
      </div>
    </div>
  );
}
