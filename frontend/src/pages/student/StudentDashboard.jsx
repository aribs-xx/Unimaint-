import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const HOSTELS = {
  male: [
    'New Daniel Hall',
    'Daniel One',
    'Guest House One',
    'Guest House Two',
    'House of Daniel',
    'Regional House',
  ],
  female: [
    'New Elizabeth Hall',
    'New Elizabeth Hall Two',
    'Elizabeth One',
    'Elizabeth Two',
  ],
};

const FACILITIES = [
  'Fan',
  'Socket',
  'Bulb',
  'Toilet Bulb',
  'Wardrobe Key',
  'Fan Socket',
  'Water Tap',
  'Bathroom Mirror',
  'Mixer Tap',
  'Mattress',
  'Hostel Wall / Paint',
  'Window Net',
  'Room Key',
  'Door Handle',
  'Water Closet',
  'Bunk Ladder',
  'Toilet Cover',
  'State of the Room',
];

const CONDITIONS = [
  'Working Perfect',
  'Not Working',
  'Not Available',
  'Unkempt',
  'Neat',
  'Damaged',
  'Partially Working',
];

const CONDITION_STYLE = {
  'Working Perfect':  'bg-green-50 text-green-700',
  'Not Working':      'bg-red-50 text-red-700',
  'Not Available':    'bg-gray-100 text-gray-600',
  'Unkempt':          'bg-amber-50 text-amber-700',
  'Neat':             'bg-green-50 text-green-700',
  'Damaged':          'bg-red-50 text-red-700',
  'Partially Working':'bg-amber-50 text-amber-700',
};

const STATUS_STYLE = {
  pending:              'bg-amber-50 text-amber-800',
  porter_approved:      'bg-purple-50 text-purple-800',
  head_porter_approved: 'bg-blue-50 text-blue-800',
  final_approved:       'bg-green-50 text-green-800',
  declined:             'bg-red-50 text-red-700',
};

const STATUS_LABEL = {
  pending:              'Pending',
  porter_approved:      'Porter approved',
  head_porter_approved: 'Head porter approved',
  final_approved:       'Resolved',
  declined:             'Declined',
};

// Build default conditions object
const defaultConditions = () =>
  FACILITIES.reduce((acc, f) => ({ ...acc, [f]: '' }), {});

export default function StudentDashboard() {
  const [tab, setTab]     = useState('new');
 const [form, setForm] = useState({
  gender: '', hostelBlock: '', roomNumber: '', description: '', assignedPorter: ''
});
  const [conditions, setConditions] = useState(defaultConditions());
  const [reports, setReports]       = useState([]);
  const [selected, setSelected]     = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted]   = useState(false);
  const [error, setError]           = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchReports = () => {
    api.get('/hostel-reports/my')
      .then(res => setReports(res.data.data.reports))
      .catch(console.error);
  };

  useEffect(() => { if (tab === 'history') fetchReports(); }, [tab]);
  const [porters, setPorters] = useState([]);

  useEffect(() => {
  api.get('/users/porters')
    .then(res => setPorters(res.data.data.porters))
    .catch(() => {}); // silently fail if no porters yet
  }, []);

  const setCondition = (facility, value) => {
    setConditions(prev => ({ ...prev, [facility]: value }));
  };

  // Build a checklistItems array from conditions for storage
  const buildChecklistItems = () =>
    FACILITIES
      .filter(f => conditions[f])
      .map(f => `${f}: ${conditions[f]}`);

  // Count items needing attention
  const issueCount = Object.values(conditions).filter(v =>
    ['Not Working', 'Not Available', 'Damaged', 'Partially Working', 'Unkempt'].includes(v)
  ).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSubmitting(true);
    try {
      const checklistItems = buildChecklistItems();
      if (checklistItems.length === 0) {
        setError('Please assess at least one facility item before submitting.');
        setSubmitting(false);
        return;
      }
      await api.post('/hostel-reports', {
        title:       `Room Condition Report — Block ${form.hostelBlock} / Room ${form.roomNumber}`,
        description: form.description || 'Facility condition assessment submitted.',
        hostelBlock: form.hostelBlock,
        roomNumber:  form.roomNumber,
        checklistItems,
        assignedPorter: form.assignedPorter || null,
      });
      setSubmitted(true);
      setForm({ gender: '', hostelBlock: '', roomNumber: '', description: '', assignedPorter: '' });
      setConditions(defaultConditions());
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const Sidebar = () => (
    <aside className="w-48 bg-[#f9faf7] border-r border-green-100 flex flex-col flex-shrink-0">
      <div className="p-4 border-b border-green-100 flex items-center gap-2">
        <div className="w-6 h-6 bg-green-700 rounded-md flex items-center justify-center">
          <span className="text-green-100 text-xs font-bold">U</span>
        </div>
        <span className="text-sm font-medium text-green-900">UniMaint</span>
      </div>
      <div className="p-3 border-b border-green-100">
        <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center
                        text-xs font-medium text-green-800 mb-1">
          {user?.fullName?.slice(0,2).toUpperCase()}
        </div>
        <p className="text-xs font-medium text-gray-800 truncate">{user?.fullName}</p>
        <p className="text-xs text-green-600">Student</p>
      </div>
      <nav className="flex-1 pt-2">
        {[['new','New report'],['history','My reports']].map(([id, label]) => (
          <button key={id} onClick={() => { setTab(id); setSelected(null); }}
            className={`w-full text-left flex items-center justify-between px-4 py-2 text-xs border-l-2 transition-colors
              ${tab === id ? 'text-green-700 bg-green-50 border-green-700 font-medium' : 'text-gray-500 border-transparent hover:text-green-700'}`}>
            {label}
          </button>
        ))}
      </nav>
      <button onClick={() => { logout(); navigate('/login'); }}
        className="m-3 text-xs text-gray-400 hover:text-red-600 text-left px-3 py-2">
        Sign out
      </button>
    </aside>
  );

  // ── Detail view for a selected report
  const ReportDetail = ({ report, onBack }) => {
    const items = report.checklistItems || [];
    const parsed = items.map(item => {
      const [facility, ...rest] = item.split(': ');
      return { facility, condition: rest.join(': ') };
    });
    const issues = parsed.filter(i =>
      ['Not Working','Not Available','Damaged','Partially Working','Unkempt'].includes(i.condition)
    );

    return (
      <div className="max-w-2xl">
        <button onClick={onBack} className="text-xs text-green-700 hover:underline mb-4 block">
          ← Back to reports
        </button>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-base font-medium text-gray-900">{report.title}</h2>
            <p className="text-xs text-gray-400 mt-1">
              Submitted {new Date(report.createdAt).toLocaleDateString()}
            </p>
          </div>
          <span className={`text-xs px-3 py-1 rounded-full font-medium ${STATUS_STYLE[report.status]}`}>
            {STATUS_LABEL[report.status]}
          </span>
        </div>

        {issues.length > 0 && (
          <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-4">
            <p className="text-xs font-medium text-red-700 mb-2">
              {issues.length} item{issues.length > 1 ? 's' : ''} needing attention
            </p>
            <div className="flex flex-wrap gap-2">
              {issues.map(i => (
                <span key={i.facility}
                  className="text-xs bg-white border border-red-200 text-red-700 px-2 py-1 rounded-full">
                  {i.facility} — {i.condition}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left px-4 py-2.5 font-medium text-green-700">Facility</th>
                <th className="text-left px-4 py-2.5 font-medium text-green-700">Condition</th>
              </tr>
            </thead>
            <tbody>
              {parsed.map(({ facility, condition }) => (
                <tr key={facility} className="border-t border-gray-50">
                  <td className="px-4 py-2.5 font-medium text-gray-800">{facility}</td>
                  <td className="px-4 py-2.5">
                    {condition ? (
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CONDITION_STYLE[condition] || 'bg-gray-100 text-gray-600'}`}>
                        {condition}
                      </span>
                    ) : (
                      <span className="text-gray-300 text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="h-12 border-b border-gray-100 flex items-center px-6 flex-shrink-0 justify-between">
          <p className="text-sm font-medium">
            {tab === 'new' ? 'Room condition report' : 'My reports'}
          </p>
          {tab === 'history' && (
            <button onClick={fetchReports} className="text-xs text-green-700 hover:underline">↻ Refresh</button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6">

          {/* ── NEW REPORT TAB */}
          {tab === 'new' && (
            submitted ? (
              <div className="flex flex-col items-center justify-center h-full gap-4">
                <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                  <span className="text-green-700 text-2xl">✓</span>
                </div>
                <h2 className="text-base font-medium text-gray-900">Report submitted!</h2>
                <p className="text-sm text-gray-500 text-center max-w-xs">
                  Your porter has been notified and will inspect your room shortly.
                </p>
                <button onClick={() => setSubmitted(false)}
                  className="text-sm text-green-700 border border-green-200 px-5 py-2 rounded-lg hover:bg-green-50 transition-colors">
                  Submit another report
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="max-w-2xl">
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-xs text-red-700 mb-4">
                    {error}
                  </div>
                )}

              {/* Room details */}
<div className="bg-white border border-gray-100 rounded-xl p-4 mb-4">
  <p className="text-xs font-medium text-gray-700 mb-3">Room details</p>

  {/* Assign to porter */}
<div className="mb-3">
  <label className="text-xs text-green-700 font-medium block mb-1">
    Assign to porter (optional)
  </label>
  {porters.length === 0 ? (
    <p className="text-xs text-gray-400 italic">No porters available in the system yet.</p>
  ) : (
    <select value={form.assignedPorter}
      onChange={e => setForm({ ...form, assignedPorter: e.target.value })}
      className="w-full h-9 border border-green-200 rounded-lg px-3 text-xs focus:outline-none focus:border-green-600 bg-white">
      <option value="">Any available porter</option>
      {porters.map(porter => (
        <option key={porter._id} value={porter._id}>
          {porter.fullName}
        </option>
      ))}
    </select>
  )}
  <p className="text-xs text-gray-400 mt-1">
    If you leave this blank, the report will be visible to all porters.
  </p>
</div>

  {/* Gender selection */}
  <div className="mb-3">
    <label className="text-xs text-green-700 font-medium block mb-1">Hostel type *</label>
    <div className="flex gap-3">
      {['male', 'female'].map(g => (
        <button key={g} type="button"
          onClick={() => setForm({ ...form, gender: g, hostelBlock: '' })}
          className={`flex-1 h-9 rounded-lg text-xs font-medium border transition-colors capitalize
            ${form.gender === g
              ? g === 'male'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-pink-500 text-white border-pink-500'
              : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}`}>
          {g === 'male' ? '👨 Male Hostel' : '👩 Female Hostel'}
        </button>
      ))}
    </div>
  </div>

  {/* Hostel name — only shows after gender is selected */}
  {form.gender && (
    <div className="mb-3">
      <label className="text-xs text-green-700 font-medium block mb-1">Hostel name *</label>
      <select required value={form.hostelBlock}
        onChange={e => setForm({ ...form, hostelBlock: e.target.value })}
        className="w-full h-9 border border-green-200 rounded-lg px-3 text-xs focus:outline-none focus:border-green-600 bg-white">
        <option value="">Select your hostel</option>
        {HOSTELS[form.gender].map(h => (
          <option key={h} value={h}>{h}</option>
        ))}
      </select>
    </div>
  )}

  <div className="mb-3">
    <label className="text-xs text-green-700 font-medium block mb-1">Room number *</label>
    <input required value={form.roomNumber}
      onChange={e => setForm({ ...form, roomNumber: e.target.value })}
      placeholder="e.g. 204"
      className="w-full h-9 border border-green-200 rounded-lg px-3 text-xs focus:outline-none focus:border-green-600"/>
  </div>

  <div>
    <label className="text-xs text-green-700 font-medium block mb-1">
      Additional comments (optional)
    </label>
    <textarea rows={2} value={form.description}
      onChange={e => setForm({ ...form, description: e.target.value })}
      placeholder="Any additional details about the room condition..."
      className="w-full border border-green-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-green-600 resize-none"/>
  </div>
</div>

                {/* Facility condition table */}
                <div className="bg-white border border-gray-100 rounded-xl overflow-hidden mb-4">
                  <div className="px-4 py-3 border-b border-gray-50 flex items-center justify-between">
                    <p className="text-xs font-medium text-gray-700">Facility condition assessment</p>
                    {issueCount > 0 && (
                      <span className="text-xs bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded-full">
                        {issueCount} issue{issueCount > 1 ? 's' : ''} flagged
                      </span>
                    )}
                  </div>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left px-4 py-2.5 font-medium text-green-700 w-1/2">Facility Item</th>
                        <th className="text-left px-4 py-2.5 font-medium text-green-700">Condition</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FACILITIES.map((facility, i) => (
                        <tr key={facility} className={`border-t border-gray-50 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                          <td className="px-4 py-2 font-medium text-gray-800">{facility}</td>
                          <td className="px-4 py-2">
                            <select
                              value={conditions[facility]}
                              onChange={e => setCondition(facility, e.target.value)}
                              className={`w-full h-8 border rounded-lg px-2 text-xs focus:outline-none focus:border-green-600 transition-colors
                                ${conditions[facility]
                                  ? `${CONDITION_STYLE[conditions[facility]]} border-transparent`
                                  : 'border-gray-200 bg-white text-gray-400'}`}>
                              <option value="">Select condition</option>
                              {CONDITIONS.map(c => (
                                <option key={c} value={c}>{c}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <button type="submit" disabled={submitting}
                  className="w-full h-11 bg-green-700 hover:bg-green-900 text-white rounded-lg
                             text-sm font-medium disabled:opacity-60 transition-colors">
                  {submitting ? 'Submitting...' : 'Submit room condition report →'}
                </button>
              </form>
            )
          )}

          {/* ── HISTORY TAB */}
          {tab === 'history' && (
            selected ? (
              <ReportDetail report={selected} onBack={() => setSelected(null)}/>
            ) : (
              <div className="max-w-2xl">
                {reports.length === 0
                  ? (
                    <div className="flex flex-col items-center justify-center h-48 gap-3">
                      <span className="text-3xl">📭</span>
                      <p className="text-sm font-medium text-gray-700">No reports yet</p>
                      <p className="text-xs text-gray-400">Your submitted reports will appear here.</p>
                    </div>
                  ) : (
                    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-gray-50">
                            <th className="text-left px-4 py-3 font-medium text-green-700">Report</th>
                            <th className="text-left px-4 py-3 font-medium text-green-700">Room</th>
                            <th className="text-left px-4 py-3 font-medium text-green-700">Date</th>
                            <th className="text-left px-4 py-3 font-medium text-green-700">Status</th>
                            <th className="text-left px-4 py-3 font-medium text-green-700"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {reports.map(r => (
                            <tr key={r._id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                              <td className="px-4 py-3 font-medium text-gray-900 max-w-[160px] truncate">
                                {r.title}
                              </td>
                              <td className="px-4 py-3 text-gray-500">
                                {r.hostelBlock} / Rm {r.roomNumber}
                              </td>
                              <td className="px-4 py-3 text-gray-400">
                                {new Date(r.createdAt).toLocaleDateString()}
                              </td>
                              <td className="px-4 py-3">
                               <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${STATUS_STYLE[r.status]}`}>
                                  {r.status === 'final_approved' && <span>✅</span>}
                                  {r.status === 'declined' && <span>❌</span>}
                                  {STATUS_LABEL[r.status]}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <button onClick={() => setSelected(r)}
                                  className="text-xs text-green-700 border border-green-200 px-3 py-1 rounded-lg hover:bg-green-50">
                                  View
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                }
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}