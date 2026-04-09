import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCollegeById, updateCollegeStatus, createCollegeAdmin } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import LogTimeline from '../components/LogTimeline';
import CollegeLogo from '../components/CollegeLogo';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../hooks/useToast';

/* ── Section card ─────────────────────────────────────────── */
function Section({ title, icon, children }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
        <span className="text-lg">{icon}</span>
        <h3 className="font-semibold text-slate-800 text-base">{title}</h3>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

/* ── Label / value row ────────────────────────────────────── */
function InfoRow({ label, value }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-3 border-b border-slate-100 last:border-0">
      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide w-40 flex-shrink-0 mt-0.5">
        {label}
      </span>
      <span className="text-sm text-slate-900 font-medium flex-1">
        {value ?? <span className="text-slate-400 italic text-xs">Not provided</span>}
      </span>
    </div>
  );
}

/* ── Copy field ───────────────────────────────────────────── */
function CopyField({ label, value }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="mb-4">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">{label}</p>
      <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
        <code className="flex-1 text-sm font-mono text-slate-800 select-all break-all">{value}</code>
        <button
          onClick={handleCopy}
          className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${
            copied ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
          }`}
        >
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════ */
export default function CollegeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adminCreated, setAdminCreated] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [credentials, setCredentials] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [rejectModal, setRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => { fetchCollege(); }, [id]);

  const fetchCollege = async () => {
    setLoading(true);
    try {
      const res = await getCollegeById(id);
      setCollege(res.data.data);
      setAdminCreated(res.data.adminCreated);
    } catch {
      addToast('Failed to load college details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    setStatusLoading(true);
    try {
      await updateCollegeStatus(id, 'approved');
      addToast('College approved successfully! ✅', 'success');
      fetchCollege();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to approve', 'error');
    } finally { setStatusLoading(false); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { addToast('Please provide a rejection reason.', 'warning'); return; }
    setStatusLoading(true);
    try {
      await updateCollegeStatus(id, 'rejected', rejectReason);
      addToast('College rejected.', 'info');
      setRejectModal(false);
      setRejectReason('');
      fetchCollege();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to reject', 'error');
    } finally { setStatusLoading(false); }
  };

  const handleCreateAdmin = async () => {
    if (selectedPerson === '') { addToast('Please select a contact person.', 'warning'); return; }
    setAdminLoading(true);
    try {
      const res = await createCollegeAdmin(id, parseInt(selectedPerson));
      setCredentials(res.data.credentials);
      setModalOpen(true);
      setAdminCreated(true);
      addToast('College admin created successfully! 🎉', 'success');
      fetchCollege();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create admin', 'error');
    } finally { setAdminLoading(false); }
  };

  if (loading) return <LoadingSpinner message="Loading college details..." />;
  if (!college) return <div className="text-center py-20 text-gray-400">College not found.</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* ── Page header ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-2">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors shadow-sm">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          {/* College logo (large) */}
          <CollegeLogo college={college} size="lg" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{college.collegeName}</h1>
            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              <StatusBadge status={college.status} />
              <span className="text-sm font-medium text-slate-500">{college.category}</span>
              {college.code && (
                <span className="font-mono text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md border border-slate-200">{college.code}</span>
              )}
            </div>
          </div>
        </div>

        {college.status === 'pending' && (
          <div className="flex items-center gap-3 flex-shrink-0">
            <button onClick={() => setRejectModal(true)} disabled={statusLoading}
              className="px-4 py-2 rounded-xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors disabled:opacity-50">
              ❌ Reject
            </button>
            <button onClick={handleApprove} disabled={statusLoading}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50">
              {statusLoading ? '...' : '✅ Approve'}
            </button>
          </div>
        )}
      </div>

      {/* ── 1. Basic Info ── */}
      <Section title="Basic Information" icon="🏫">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
          <div>
            <InfoRow label="Category" value={college.category} />
            <InfoRow label="Code Type" value={college.codeType} />
            <InfoRow label="Code" value={college.code} />
            <InfoRow label="Affiliated To" value={college.affiliatedTo} />
            <InfoRow label="Domain" value={college.domain} />
          </div>
          <div>
            <InfoRow label="NAAC Grade" value={college.naacGrade} />
            <InfoRow label="NIRF Ranking" value={college.nirfRanking ? `#${college.nirfRanking}` : null} />
            <InfoRow label="Established" value={college.establishedYear} />
            <InfoRow label="Websites" value={
              college.websites?.length
                ? college.websites.map((w, i) => (
                    <a key={i} href={w} target="_blank" rel="noreferrer"
                       className="text-indigo-600 hover:underline block text-sm">{w}</a>
                  ))
                : null
            } />
          </div>
        </div>
        {/* Logo preview */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-4">
          <CollegeLogo college={college} size="lg" />
          <div>
            <p className="text-xs text-gray-400 uppercase font-semibold tracking-wide">College Logo</p>
            <p className="text-sm text-gray-600 mt-0.5">{college.logo || 'Logo from initials'}</p>
          </div>
        </div>
      </Section>

      {/* ── 2. Address ── */}
      <Section title="Address & Campuses" icon="📍">
        {college.campuses?.length ? (
          <div className="space-y-4">
            {college.campuses.map((c, i) => (
              <div key={i} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                <p className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                  {c.campusName}
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                  <div><span className="text-gray-400 text-xs">Address</span><p className="text-gray-700">{c.addressLine}</p></div>
                  <div><span className="text-gray-400 text-xs">City</span><p className="text-gray-700">{c.city}</p></div>
                  <div><span className="text-gray-400 text-xs">State</span><p className="text-gray-700">{c.state}</p></div>
                  <div><span className="text-gray-400 text-xs">Pincode</span><p className="text-gray-700 font-mono">{c.pincode}</p></div>
                  <div><span className="text-gray-400 text-xs">Latitude</span><p className="text-gray-700 font-mono">{c.latitude}</p></div>
                  <div><span className="text-gray-400 text-xs">Longitude</span><p className="text-gray-700 font-mono">{c.longitude}</p></div>
                </div>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-gray-400 italic">No campus data provided.</p>}
      </Section>

      {/* ── 3. Contact ── */}
      <Section title="Contact Information" icon="📞">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Mobile Numbers</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {college.phones?.length
                ? college.phones.map((p, i) => <span key={i} className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-mono rounded-lg border border-blue-100">{p}</span>)
                : <p className="text-sm text-gray-400 italic">None</p>}
            </div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Landlines</p>
            <div className="flex flex-wrap gap-2">
              {college.landlines?.length
                ? college.landlines.map((l, i) => <span key={i} className="px-3 py-1 bg-purple-50 text-purple-700 text-xs font-mono rounded-lg border border-purple-100">{l}</span>)
                : <p className="text-sm text-gray-400 italic">None</p>}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Contact Persons</p>
            {college.contactPersons?.length ? (
              <div className="space-y-3">
                {college.contactPersons.map((cp, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200">
                    <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center flex-shrink-0">
                      {cp.firstName?.[0]}{cp.lastName?.[0]}
                    </div>
                    <div className="text-sm">
                      <p className="font-semibold text-gray-800">{[cp.prefix, cp.firstName, cp.lastName].filter(Boolean).join(' ')}</p>
                      <p className="text-xs text-gray-400">{cp.gender}</p>
                      <a href={`mailto:${cp.email}`} className="text-indigo-600 text-xs hover:underline">{cp.email}</a>
                      {cp.phones?.map((ph, j) => <p key={j} className="text-xs text-gray-500 font-mono">{ph}</p>)}
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-gray-400 italic">No contact persons listed.</p>}
          </div>
        </div>
      </Section>

      {/* ── 4. Create College Admin ── */}
      {college.status === 'approved' && (
        <Section title="Create College Admin" icon="🔑">
          {adminCreated ? (
            <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-xl border border-emerald-200">
              <span className="text-2xl">✅</span>
              <div>
                <p className="font-semibold text-emerald-800">Admin Already Created</p>
                <p className="text-sm text-emerald-600">A login account has already been generated for this college.</p>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-4">Select a contact person to generate secure login credentials for the college admin portal.</p>
              <div className="flex items-end gap-3 flex-wrap">
                <div className="flex-1 min-w-48">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Contact Person</label>
                  <select value={selectedPerson} onChange={(e) => setSelectedPerson(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-gray-800 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none">
                    <option value="">— Choose a person —</option>
                    {college.contactPersons?.map((cp, i) => (
                      <option key={i} value={i}>
                        {[cp.prefix, cp.firstName, cp.lastName].filter(Boolean).join(' ')} ({cp.email})
                      </option>
                    ))}
                  </select>
                </div>
                <button onClick={handleCreateAdmin} disabled={adminLoading || selectedPerson === ''}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                  {adminLoading
                    ? <><svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Creating...</>
                    : '🔑 Create Admin'}
                </button>
              </div>
            </>
          )}
        </Section>
      )}

      {/* ── 5. Activity Logs ── (data from backend) */}
      <Section title="Activity Logs" icon="📋">
        <LogTimeline logs={college.logs} />
      </Section>

      {/* ── Credentials Modal ── */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="🎉 Admin Credentials Generated">
        <div>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl mb-5 flex gap-2">
            <span className="text-amber-600 text-lg">⚠️</span>
            <p className="text-sm text-amber-700 font-medium">
              These credentials will <strong>NOT</strong> be shown again. Save them immediately.
            </p>
          </div>
          {credentials && (<>
            <CopyField label="Admin Name" value={credentials.name} />
            <CopyField label="Email" value={credentials.email} />
            <CopyField label="Generated User ID" value={credentials.userId} />
            <CopyField label="Password" value={credentials.password} />
          </>)}
          <button onClick={() => setModalOpen(false)}
            className="mt-4 w-full py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors">
            I've saved the credentials
          </button>
        </div>
      </Modal>

      {/* ── Reject Modal ── */}
      <Modal isOpen={rejectModal} onClose={() => setRejectModal(false)} title="❌ Reject College Registration">
        <div>
          <p className="text-sm text-gray-500 mb-3">Provide a reason. This will be logged in the college activity.</p>
          <textarea rows={4} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Incomplete affiliation documents, invalid NAAC grade..."
            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-800 focus:ring-2 focus:ring-red-400 focus:border-transparent outline-none resize-none" />
          <div className="flex gap-3 mt-4">
            <button onClick={() => setRejectModal(false)}
              className="flex-1 py-2.5 border border-gray-300 rounded-xl text-gray-600 text-sm font-semibold hover:bg-gray-50">Cancel</button>
            <button onClick={handleReject} disabled={statusLoading}
              className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 disabled:opacity-50">
              {statusLoading ? 'Rejecting...' : 'Confirm Reject'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
