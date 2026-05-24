import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const CHECKLIST = ['Projector / display','Air conditioning','Seating / desks','Lab equipment','Electrical / lighting','Network / internet','Whiteboard','Other'];

const STATUS_STYLE = {
  pending:       'bg-amber-50 text-amber-800',
  hod_approved:  'bg-purple-50 text-purple-800',
  final_approved:'bg-green-50 text-green-800',
  declined:      'bg-red-50 text-red-700',
};

const STATUS_LABEL = {
  pending:       'Pending HOD review',
  hod_approved:  'HOD approved',
  final_approved:'✅ Resolved',
  declined:      '❌ Declined',
};

export default function StaffDashboard() {
  const [tab, setTab]     = useState('new');
  const [form, setForm]   = useState({ reportType:'maintenance', title:'', description:'', department:'', location:'' });
  const [checked, setChecked] = useState([]);
  const [reports, setReports] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted]   = useState(false);
  const [error, setError] = useState('');
  const { user, logout }  = useAuth();
  const navigate = useNavigate();

  const fetchReports = () => {
    api.get('/academic-reports/my').then(res => setReports(res.data.data.reports)).catch(console.error);
  };

  useEffect(() => { if (tab === 'history') fetchReports(); }, [tab]);

  const toggleCheck = (item) =>
    setChecked(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSubmitting(true);
    try {
      await api.post('/academic-reports', { ...form, checklistItems: checked });
      setSubmitted(true);
      setForm({ reportType:'maintenance', title:'', description:'', department:'', location:'' });
      setChecked([]);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen bg-white">
      <aside className="w-48 bg-[#faf9ff] border-r border-purple-100 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-purple-100 flex items-center gap-2">
          <div className="w-6 h-6 bg-purple-600 rounded-md flex items-center justify-center">
            <span className="text-purple-100 text-xs font-bold">U</span>
          </div>
          <span className="text-sm font-medium text-purple-900">UniMaint</span>
        </div>
        <div className="p-3 border-b border-purple-100">
          <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center text-xs font-medium text-purple-800 mb-1">
            {user?.fullName?.slice(0,2).toUpperCase()}
          </div>
          <p className="text-xs font-medium truncate">{user?.fullName}</p>
          <p className="text-xs text-purple-600">Staff / Lecturer</p>
        </div>
        <nav className="flex-1 pt-2">
          {[['new','New report'],['history','My reports']].map(([id,label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`w-full text-left flex items-center gap-2 px-4 py-2 text-xs border-l-2 transition-colors
                ${tab===id ? 'text-purple-700 bg-purple-50 border-purple-700 font-medium' : 'text-gray-500 border-transparent hover:text-purple-700'}`}>
              {label}
            </button>
          ))}
        </nav>
        <button onClick={() => { logout(); navigate('/login'); }}
          className="m-3 text-xs text-gray-400 hover:text-red-600 text-left px-3 py-2">Sign out</button>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="h-12 border-b border-gray-100 flex items-center px-6 flex-shrink-0">
          <p className="text-sm font-medium">{tab === 'new' ? 'New report / facility request' : 'My reports'}</p>
        </div>
        <div className="flex-1 overflow-y-auto p-6">

          {tab === 'new' && (
            submitted ? (
              <div className="flex flex-col items-center justify-center h-full gap-4">
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                  <span className="text-purple-700 text-xl">✓</span>
                </div>
                <h2 className="text-base font-medium">Report submitted!</h2>
                <p className="text-sm text-gray-500">Your HOD has been notified and will review it shortly.</p>
                <button onClick={() => setSubmitted(false)}
                  className="text-sm text-purple-700 border border-purple-200 px-4 py-2 rounded-lg hover:bg-purple-50">
                  Submit another report
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
                {error && <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2 text-xs text-red-700">{error}</div>}

                <div className="bg-white border border-gray-100 rounded-xl p-4">
                  <p className="text-xs font-medium text-gray-700 mb-3">Report type</p>
                  <div className="flex gap-2 flex-wrap">
                    {[['maintenance','Maintenance'],['equipment_request','Equipment request'],['environment','Environment']].map(([val,label]) => (
                      <button key={val} type="button" onClick={() => setForm({...form, reportType: val})}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-colors
                          ${form.reportType===val ? 'bg-purple-600 text-white border-purple-600' : 'border-purple-200 text-purple-700 hover:bg-purple-50'}`}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-gray-100 rounded-xl p-4">
                  <p className="text-xs font-medium text-gray-700 mb-3">Details</p>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="text-xs text-purple-700 font-medium block mb-1">Department *</label>
                      <input required value={form.department} onChange={e => setForm({...form, department: e.target.value})}
                        placeholder="e.g. Computer Science"
                        className="w-full h-9 border border-purple-200 rounded-lg px-3 text-xs focus:outline-none focus:border-purple-500"/>
                    </div>
                    <div>
                      <label className="text-xs text-purple-700 font-medium block mb-1">Location *</label>
                      <input required value={form.location} onChange={e => setForm({...form, location: e.target.value})}
                        placeholder="e.g. Lab 3 / Room 204"
                        className="w-full h-9 border border-purple-200 rounded-lg px-3 text-xs focus:outline-none focus:border-purple-500"/>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="text-xs text-purple-700 font-medium block mb-1">Report title *</label>
                    <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                      placeholder="e.g. Projector not working in LT3"
                      className="w-full h-9 border border-purple-200 rounded-lg px-3 text-xs focus:outline-none focus:border-purple-500"/>
                  </div>
                  <div>
                    <label className="text-xs text-purple-700 font-medium block mb-1">Description *</label>
                    <textarea required rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                      placeholder="Describe the issue in detail..."
                      className="w-full border border-purple-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-purple-500 resize-none"/>
                  </div>
                </div>

                <div className="bg-white border border-gray-100 rounded-xl p-4">
                  <p className="text-xs font-medium text-gray-700 mb-3">Facility checklist (optional)</p>
                  <div className="grid grid-cols-2 gap-2">
                    {CHECKLIST.map(item => (
                      <label key={item} className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                        <input type="checkbox" checked={checked.includes(item)} onChange={() => toggleCheck(item)}
                          className="accent-purple-600"/>
                        {item}
                      </label>
                    ))}
                  </div>
                </div>

                <button type="submit" disabled={submitting}
                  className="px-6 py-2 text-xs bg-purple-600 text-white rounded-lg hover:bg-purple-800 disabled:opacity-60 transition-colors">
                  {submitting ? 'Submitting...' : 'Submit to HOD →'}
                </button>
              </form>
            )
          )}

          {tab === 'history' && (
            <div className="max-w-2xl">
              <button onClick={fetchReports} className="text-xs text-purple-700 mb-4 hover:underline">↻ Refresh</button>
              {reports.length === 0
                ? <p className="text-sm text-gray-400">No reports submitted yet.</p>
                : (
                  <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="text-left px-4 py-3 font-medium text-purple-700">Title</th>
                          <th className="text-left px-4 py-3 font-medium text-purple-700">Type</th>
                          <th className="text-left px-4 py-3 font-medium text-purple-700">Submitted</th>
                          <th className="text-left px-4 py-3 font-medium text-purple-700">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reports.map(r => (
                          <tr key={r._id} className="border-t border-gray-50">
                            <td className="px-4 py-3 font-medium">{r.title}</td>
                            <td className="px-4 py-3 text-gray-500 capitalize">{r.reportType?.replace('_',' ')}</td>
                            <td className="px-4 py-3 text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded-full font-medium ${STATUS_STYLE[r.status]}`}>
                                {STATUS_LABEL[r.status]}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              }
            </div>
          )}
        </div>
      </div>
    </div>
  );
}