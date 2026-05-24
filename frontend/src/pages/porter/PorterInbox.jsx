import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Spinner    from '../../components/shared/Spinner';
import EmptyState from '../../components/shared/EmptyState';
import Toast      from '../../components/shared/Toast';
import useToast   from '../../hooks/useToast';

const STATUS_STYLE = {
  pending:              'bg-amber-50 text-amber-800 border-amber-200',
  porter_approved:      'bg-purple-50 text-purple-800 border-purple-200',
  head_porter_approved: 'bg-blue-50 text-blue-800 border-blue-200',
  final_approved:       'bg-green-50 text-green-800 border-green-200',
  declined:             'bg-red-50 text-red-800 border-red-200',
};

const STATUS_LABEL = {
  pending:              'Pending',
  porter_approved:      'Porter approved',
  head_porter_approved: 'Head porter approved',
  final_approved:       '✅ Resolved',
  declined:             '❌ Declined',
};

export default function PorterInbox() {
  const [tab, setTab]           = useState('inbox');
  const [reports, setReports]   = useState([]);
  const [history, setHistory]   = useState([]);
  const [selected, setSelected] = useState(null);
  const [note, setNote]         = useState('');
  const [processing, setProcessing] = useState(false);
  const [loading, setLoading]   = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();

  const fetchInbox = () => {
    setLoading(true);
    api.get('/approvals/hostel-inbox')
      .then(res => setReports(res.data.data.reports))
      .catch(() => showToast('Failed to load inbox', 'error'))
      .finally(() => setLoading(false));
  };

  const fetchHistory = () => {
    setHistoryLoading(true);
    api.get('/approvals/porter-history')
      .then(res => setHistory(res.data.data.reports))
      .catch(() => showToast('Failed to load history', 'error'))
      .finally(() => setHistoryLoading(false));
  };

  useEffect(() => { fetchInbox(); }, []);
  useEffect(() => { if (tab === 'history') fetchHistory(); }, [tab]);

  const handleDecision = async (decision) => {
    setProcessing(true);
    try {
      await api.post('/approvals/decide', {
        reportId: selected._id, reportType: 'hostel', decision, note,
      });
      showToast(decision === 'approved' ? 'Report approved and forwarded to Head Porter!' : 'Report declined.', decision === 'approved' ? 'success' : 'info');
      setSelected(null); setNote('');
      fetchInbox();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="flex h-screen bg-white">
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast}/>}

      <aside className="w-48 bg-[#f9faf7] border-r border-green-100 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-green-100 flex items-center gap-2">
          <div className="w-6 h-6 bg-green-700 rounded-md flex items-center justify-center">
            <span className="text-green-100 text-xs font-bold">U</span>
          </div>
          <span className="text-sm font-medium text-green-900">UniMaint</span>
        </div>
        <div className="p-3 border-b border-green-100">
          <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center text-xs font-medium text-green-800 mb-1">
            {user?.fullName?.slice(0,2).toUpperCase()}
          </div>
          <p className="text-xs font-medium truncate">{user?.fullName}</p>
          <p className="text-xs text-green-600">Porter</p>
        </div>
        <nav className="flex-1 pt-2">
          {[['inbox','Inbox'],['history','History']].map(([id, label]) => (
            <button key={id} onClick={() => { setTab(id); setSelected(null); }}
              className={`w-full text-left flex items-center justify-between px-4 py-2 text-xs border-l-2 transition-colors
                ${tab === id ? 'text-green-700 bg-green-50 border-green-700 font-medium' : 'text-gray-500 border-transparent hover:text-green-700'}`}>
              {label}
              {id === 'inbox' && reports.length > 0 && (
                <span className="bg-green-100 text-green-800 px-1.5 py-0.5 rounded-full">{reports.length}</span>
              )}
            </button>
          ))}
        </nav>
        <button onClick={() => { logout(); navigate('/login'); }}
          className="m-3 text-xs text-gray-400 hover:text-red-600 text-left px-3 py-2">Sign out</button>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="h-12 border-b border-gray-100 flex items-center px-6 flex-shrink-0 justify-between">
          <div>
            <p className="text-sm font-medium">{tab === 'inbox' ? 'Reports inbox' : 'Approval history'}</p>
            <p className="text-xs text-gray-400">
              {tab === 'inbox' ? `${reports.length} pending your review` : 'All reports you have actioned'}
            </p>
          </div>
          <button onClick={tab === 'inbox' ? fetchInbox : fetchHistory}
            className="text-xs text-green-700 hover:underline">↻ Refresh</button>
        </div>

        {/* INBOX TAB */}
        {tab === 'inbox' && (
          <div className="flex flex-1 overflow-hidden">
            <div className="w-72 border-r border-gray-100 overflow-y-auto flex-shrink-0">
              {loading
                ? <div className="flex items-center justify-center h-32"><Spinner/></div>
                : reports.length === 0
                ? <EmptyState icon="📭" title="Inbox is empty" subtitle="No reports are pending your inspection right now."/>
                : reports.map(r => (
                  <div key={r._id} onClick={() => { setSelected(r); setNote(''); }}
                    className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors
                      ${selected?._id === r._id ? 'bg-green-50 border-l-2 border-l-green-600' : ''}`}>
                    <p className="text-xs font-medium text-gray-900 mb-1 truncate">{r.title}</p>
                    <p className="text-xs text-gray-500 mb-2">
                      {r.student?.fullName} · Block {r.hostelBlock} / Rm {r.roomNumber}
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_STYLE[r.status]}`}>
                      {STATUS_LABEL[r.status]}
                    </span>
                  </div>
                ))
              }
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {!selected
                ? <EmptyState icon="👆" title="Select a report" subtitle="Click any report on the left to review it and take action."/>
                : (
                  <div className="max-w-lg">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h2 className="text-base font-medium">{selected.title}</h2>
                        <p className="text-xs text-gray-500 mt-1">
                          {selected.student?.fullName} · Block {selected.hostelBlock} / Room {selected.roomNumber}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full border flex-shrink-0 ml-3 ${STATUS_STYLE[selected.status]}`}>
                        {STATUS_LABEL[selected.status]}
                      </span>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4 mb-4">
                      <p className="text-xs font-medium text-gray-500 mb-2">Description</p>
                      <p className="text-sm text-gray-700 leading-relaxed">{selected.description}</p>
                    </div>
                    {selected.checklistItems?.length > 0 && (
  <div className="bg-white border border-gray-100 rounded-xl overflow-hidden mb-4">
    <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
      <p className="text-xs font-medium text-gray-700">Facility condition assessment</p>
      <span className="text-xs text-gray-400">
        {selected.checklistItems.filter(i =>
          ['Not Working','Not Available','Damaged','Partially Working','Unkempt'].some(c => i.includes(c))
        ).length} issue(s) flagged
      </span>
    </div>
    <table className="w-full text-xs">
      <thead>
        <tr className="bg-gray-50 border-b border-gray-100">
          <th className="text-left px-4 py-2.5 font-medium text-green-700">Facility</th>
          <th className="text-left px-4 py-2.5 font-medium text-green-700">Condition</th>
        </tr>
      </thead>
      <tbody>
        {selected.checklistItems.map((item, idx) => {
          const [facility, ...rest] = item.split(': ');
          const condition = rest.join(': ');
          const isIssue = ['Not Working','Not Available','Damaged','Partially Working','Unkempt'].includes(condition);
          const condStyle = {
            'Working Perfect':  'bg-green-50 text-green-700',
            'Not Working':      'bg-red-50 text-red-700',
            'Not Available':    'bg-gray-100 text-gray-600',
            'Unkempt':          'bg-amber-50 text-amber-700',
            'Neat':             'bg-green-50 text-green-700',
            'Damaged':          'bg-red-50 text-red-700',
            'Partially Working':'bg-amber-50 text-amber-700',
          };
          return (
            <tr key={idx} className={`border-t border-gray-50 ${isIssue ? 'bg-red-50/30' : ''}`}>
              <td className="px-4 py-2.5 font-medium text-gray-800">{facility}</td>
              <td className="px-4 py-2.5">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${condStyle[condition] || 'bg-gray-100 text-gray-600'}`}>
                  {condition || '—'}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
)}
                    <div className="mb-4">
                      <label className="text-xs font-medium text-green-700 block mb-1.5">Inspection note (optional)</label>
                      <textarea rows={3} value={note} onChange={e => setNote(e.target.value)}
                        placeholder="Add any inspection notes..."
                        className="w-full border border-green-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-600 resize-none"/>
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => handleDecision('approved')} disabled={processing}
                        className="flex-1 h-10 bg-green-700 hover:bg-green-900 text-white rounded-lg text-sm font-medium disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
                        {processing ? <Spinner size="sm" color="white"/> : '✓ Approve'}
                      </button>
                      <button onClick={() => handleDecision('declined')} disabled={processing}
                        className="flex-1 h-10 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-sm font-medium border border-red-200 disabled:opacity-60">
                        ✕ Decline
                      </button>
                    </div>
                  </div>
                )
              }
            </div>
          </div>
        )}

        {/* HISTORY TAB */}
        {tab === 'history' && (
          <div className="flex-1 overflow-y-auto p-6">
            {historyLoading
              ? <div className="flex items-center justify-center h-32"><Spinner/></div>
              : history.length === 0
              ? <EmptyState icon="📋" title="No history yet" subtitle="Reports you approve or decline will appear here."/>
              : (
                <div className="max-w-2xl">
                  <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="text-left px-4 py-3 font-medium text-green-700">Report</th>
                          <th className="text-left px-4 py-3 font-medium text-green-700">Room</th>
                          <th className="text-left px-4 py-3 font-medium text-green-700">Date</th>
                          <th className="text-left px-4 py-3 font-medium text-green-700">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {history.map(r => (
                          <tr key={r._id} className="border-t border-gray-50">
                            <td className="px-4 py-3 font-medium text-gray-900">{r.title}</td>
                            <td className="px-4 py-3 text-gray-500">Block {r.hostelBlock} / Rm {r.roomNumber}</td>
                            <td className="px-4 py-3 text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded-full border font-medium ${STATUS_STYLE[r.status]}`}>
                                {STATUS_LABEL[r.status]}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )
            }
          </div>
        )}
      </div>
    </div>
  );
}