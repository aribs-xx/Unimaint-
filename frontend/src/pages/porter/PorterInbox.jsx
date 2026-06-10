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
  porter_approved:      'Porter Approved',
  head_porter_approved: 'Head Porter Approved',
  final_approved:       'Resolved',
  declined:             'Declined',
};

const CONDITION_STYLE = {
  'Working Perfect':   'bg-green-50 text-green-700',
  'Not Working':       'bg-red-50 text-red-700',
  'Not Available':     'bg-gray-100 text-gray-600',
  'Unkempt':           'bg-amber-50 text-amber-700',
  'Neat':              'bg-green-50 text-green-700',
  'Damaged':           'bg-red-50 text-red-700',
  'Partially Working': 'bg-amber-50 text-amber-700',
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
      showToast(
        decision === 'approved'
          ? 'Report approved and forwarded to Head Porter!'
          : 'Report declined.',
        decision === 'approved' ? 'success' : 'info'
      );
      setSelected(null); setNote('');
      fetchInbox();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    } finally {
      setProcessing(false);
    }
  };

  // Parse checklist items into facility/condition pairs
  const parseChecklist = (items = []) =>
    items.map(item => {
      const [facility, ...rest] = item.split(': ');
      return { facility, condition: rest.join(': ') };
    });

  const issueCount = (items = []) =>
    items.filter(i =>
      ['Not Working', 'Not Available', 'Damaged', 'Partially Working', 'Unkempt']
        .some(c => i.includes(c))
    ).length;

  return (
    <div className="flex h-screen bg-white">
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast}/>}

      {/* Sidebar */}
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
          <p className="text-xs font-medium truncate">{user?.fullName}</p>
          <p className="text-xs text-green-600">Porter</p>
        </div>
        <nav className="flex-1 pt-2">
          {[['inbox','Inbox'],['history','History']].map(([id, label]) => (
            <button key={id} onClick={() => { setTab(id); setSelected(null); }}
              className={`w-full text-left flex items-center justify-between px-4 py-2 text-xs border-l-2 transition-colors
                ${tab === id
                  ? 'text-green-700 bg-green-50 border-green-700 font-medium'
                  : 'text-gray-500 border-transparent hover:text-green-700'}`}>
              {label}
              {id === 'inbox' && reports.length > 0 && (
                <span className="bg-green-100 text-green-800 text-xs px-1.5 py-0.5 rounded-full">
                  {reports.length}
                </span>
              )}
            </button>
          ))}
        </nav>
        <button onClick={() => { logout(); navigate('/login'); }}
          className="m-3 text-xs text-gray-400 hover:text-red-600 text-left px-3 py-2">
          Sign out
        </button>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="h-12 border-b border-gray-100 flex items-center px-6 flex-shrink-0 justify-between">
          <div>
            <p className="text-sm font-medium">
              {tab === 'inbox' ? 'Reports inbox' : 'Approval history'}
            </p>
            <p className="text-xs text-gray-400">
              {tab === 'inbox'
                ? `${reports.length} pending your review`
                : 'All reports you have actioned'}
            </p>
          </div>
          <button onClick={tab === 'inbox' ? fetchInbox : fetchHistory}
            className="text-xs text-green-700 hover:underline">
            ↻ Refresh
          </button>
        </div>

        {/* ── INBOX TAB */}
        {tab === 'inbox' && (
          <div className="flex flex-1 overflow-hidden">

            {/* Report list */}
            <div className="w-72 border-r border-gray-100 overflow-y-auto flex-shrink-0">
              {loading
                ? <div className="flex items-center justify-center h-32"><Spinner/></div>
                : reports.length === 0
                ? <EmptyState icon="📭" title="Inbox is empty" subtitle="No reports are pending your inspection right now."/>
                : reports.map(r => (
                  <div key={r._id}
                    onClick={() => { setSelected(r); setNote(''); }}
                    className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors
                      ${selected?._id === r._id ? 'bg-green-50 border-l-2 border-l-green-600' : ''}`}>
                    <p className="text-xs font-medium text-gray-900 mb-1 truncate">{r.title}</p>
                    <p className="text-xs text-gray-500 mb-1">
                      {r.student?.fullName} · {r.hostelBlock} / Rm {r.roomNumber}
                    </p>
                    {/* Assigned porter badge */}
                    {r.assignedPorter && (
                      <p className="text-xs text-green-700 mb-1">
                        📌 Assigned to {r.assignedPorter.fullName}
                        {r.assignedPorter._id === user?.id && (
                          <span className="ml-1 bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full text-xs">You</span>
                        )}
                      </p>
                    )}
                    {/* Issue count badge */}
                    {issueCount(r.checklistItems) > 0 && (
                      <span className="text-xs bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-full">
                        {issueCount(r.checklistItems)} issue(s)
                      </span>
                    )}
                  </div>
                ))
              }
            </div>

            {/* Detail panel */}
            <div className="flex-1 overflow-y-auto p-6">
              {!selected
                ? <EmptyState icon="👆" title="Select a report" subtitle="Click any report on the left to review it and take action."/>
                : (
                  <div className="max-w-lg">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h2 className="text-base font-medium">{selected.title}</h2>
                        <p className="text-xs text-gray-500 mt-1">
                          {selected.student?.fullName} · {selected.hostelBlock} / Room {selected.roomNumber}
                        </p>
                        {selected.assignedPorter && (
                          <p className="text-xs mt-1">
                            <span className="text-gray-400">Assigned to: </span>
                            <span className="text-green-700 font-medium">
                              {selected.assignedPorter.fullName}
                            </span>
                            {selected.assignedPorter._id === user?.id && (
                              <span className="ml-2 bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">You</span>
                            )}
                          </p>
                        )}
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full border flex-shrink-0 ml-3 ${STATUS_STYLE[selected.status]}`}>
                        {STATUS_LABEL[selected.status]}
                      </span>
                    </div>

                    {/* Description */}
                    {selected.description && (
                      <div className="bg-gray-50 rounded-xl p-4 mb-4">
                        <p className="text-xs font-medium text-gray-500 mb-1">Additional comments</p>
                        <p className="text-sm text-gray-700 leading-relaxed">{selected.description}</p>
                      </div>
                    )}

                    {/* Facility condition table */}
                    {selected.checklistItems?.length > 0 && (
                      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden mb-4">
                        <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                          <p className="text-xs font-medium text-gray-700">Facility condition assessment</p>
                          {issueCount(selected.checklistItems) > 0 && (
                            <span className="text-xs bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-full">
                              {issueCount(selected.checklistItems)} issue(s) flagged
                            </span>
                          )}
                        </div>
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                              <th className="text-left px-4 py-2.5 font-medium text-green-700">Facility</th>
                              <th className="text-left px-4 py-2.5 font-medium text-green-700">Condition</th>
                            </tr>
                          </thead>
                          <tbody>
                            {parseChecklist(selected.checklistItems).map(({ facility, condition }, idx) => {
                              const isIssue = ['Not Working','Not Available','Damaged','Partially Working','Unkempt'].includes(condition);
                              return (
                                <tr key={idx} className={`border-t border-gray-50 ${isIssue ? 'bg-red-50/40' : ''}`}>
                                  <td className="px-4 py-2.5 font-medium text-gray-800">{facility}</td>
                                  <td className="px-4 py-2.5">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
                                      ${CONDITION_STYLE[condition] || 'bg-gray-100 text-gray-600'}`}>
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

                    {/* Inspection note */}
                    <div className="mb-4">
                      <label className="text-xs font-medium text-green-700 block mb-1.5">
                        Inspection note (optional)
                      </label>
                      <textarea rows={3} value={note} onChange={e => setNote(e.target.value)}
                        placeholder="Add your inspection notes here..."
                        className="w-full border border-green-200 rounded-lg px-3 py-2 text-sm
                                   focus:outline-none focus:border-green-600 resize-none"/>
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-3">
                      <button onClick={() => handleDecision('approved')} disabled={processing}
                        className="flex-1 h-10 bg-green-700 hover:bg-green-900 text-white rounded-lg
                                   text-sm font-medium disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
                        {processing ? <Spinner size="sm" color="white"/> : '✓ Approve'}
                      </button>
                      <button onClick={() => handleDecision('declined')} disabled={processing}
                        className="flex-1 h-10 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg
                                   text-sm font-medium border border-red-200 disabled:opacity-60 transition-colors">
                        ✕ Decline
                      </button>
                    </div>
                  </div>
                )
              }
            </div>
          </div>
        )}

        {/* ── HISTORY TAB */}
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
                          <tr key={r._id} className="border-t border-gray-50 hover:bg-gray-50">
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
                              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full font-medium whitespace-nowrap border ${STATUS_STYLE[r.status]}`}>
                                {r.status === 'final_approved' && <span>✅</span>}
                                {r.status === 'declined' && <span>❌</span>}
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