// Maps DB action enum → display config
const ACTION_CONFIG = {
  CREATED:       { icon: '🏫', label: 'Created',       color: 'border-blue-200 bg-blue-50 text-blue-800',    dot: 'bg-blue-500' },
  VIEWED:        { icon: '👁️', label: 'Viewed',        color: 'border-slate-200 bg-slate-50 text-slate-600',  dot: 'bg-slate-400' },
  APPROVED:      { icon: '✅', label: 'Approved',      color: 'border-emerald-200 bg-emerald-50 text-emerald-800', dot: 'bg-emerald-500' },
  REJECTED:      { icon: '❌', label: 'Rejected',      color: 'border-red-200 bg-red-50 text-red-800',        dot: 'bg-red-500' },
  ADMIN_CREATED: { icon: '🔑', label: 'Admin Created', color: 'border-indigo-200 bg-indigo-50 text-indigo-800', dot: 'bg-indigo-500' },
};

function formatDateTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function LogTimeline({ logs = [] }) {
  if (!logs.length) {
    return (
      <div className="flex flex-col items-center py-8 gap-2 text-gray-400">
        <span className="text-3xl">📋</span>
        <p className="text-sm font-medium">No activity logs yet.</p>
      </div>
    );
  }

  // Sort latest first — data comes from backend
  const sorted = [...logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return (
    <ol className="relative border-l-2 border-gray-200 ml-4 space-y-5">
      {sorted.map((log, i) => {
        const cfg = ACTION_CONFIG[log.action] || {
          icon: '📋', label: log.action, color: 'border-gray-200 bg-gray-50 text-gray-600', dot: 'bg-gray-400',
        };

        return (
          <li key={i} className="ml-6">
            {/* Timeline dot */}
            <span className={`absolute -left-[13px] w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-xs shadow-sm ${cfg.dot}`}>
              <span className="text-white text-[10px] font-bold">{i + 1}</span>
            </span>

            <div className={`p-3.5 rounded-xl border ${cfg.color} ml-1 shadow-sm`}>
              <div className="flex items-start gap-2 justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base">{cfg.icon}</span>
                  <span className="text-sm font-semibold">{cfg.label}</span>
                </div>
                <time className="text-xs opacity-60 whitespace-nowrap flex-shrink-0 mt-0.5">
                  {formatDateTime(log.timestamp)}
                </time>
              </div>
              {/* message replaces the old details field */}
              {(log.message || log.details) && (
                <p className="text-xs mt-1.5 opacity-75 leading-relaxed pl-7">
                  {log.message || log.details}
                </p>
              )}
              {log.performedBy && (
                <p className="text-xs mt-1 opacity-50 pl-7">By: {log.performedBy}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
