import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import generateReportPDF from '../../utils/generatePDF';
import UserManagement from './UserManagement';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
  LineChart, Line,
} from 'recharts';

const COLORS = {
  green:  '#3B6D11',
  purple: '#7C3AED',
  amber:  '#F59E0B',
  red:    '#EF4444',
};

const formatDate = (date) => new Date(date).toLocaleDateString('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric'
});

export default function AdminDashboard() {
  const [tab, setTab]                         = useState('dashboard');
  const [stats, setStats]                     = useState(null);
  const [hostelPending, setHostelPending]     = useState([]);
  const [academicPending, setAcademicPending] = useState([]);
  const [allReports, setAllReports]           = useState([]);
  const [selected, setSelected]               = useState(null);
  const [selectedType, setSelectedType]       = useState('hostel');
  const [justApproved, setJustApproved]       = useState(false);
  const [note, setNote]                       = useState('');
  const [processing, setProcessing]           = useState(false);
  const [loading, setLoading]                 = useState(true);
  const [statusBreakdown, setStatusBreakdown] = useState([]);
  const [trackComparison, setTrackComparison] = useState([]);
  const [monthlyTrend, setMonthlyTrend]       = useState([]);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchData = () => {
    setLoading(true);
    api.get('/approvals/stats')
      .then(res => {
        const { stats, hostelReports, academicReports, statusBreakdown, trackComparison, monthlyTrend } = res.data.data;
        setStats(stats);
        setStatusBreakdown(statusBreakdown || []);
        setTrackComparison(trackComparison || []);
        setMonthlyTrend(monthlyTrend || []);
        setHostelPending(hostelReports.filter(r => r.status === 'head_porter_approved'));
        setAcademicPending(academicReports.filter(r => r.status === 'hod_approved'));
        setAllReports([
          ...hostelReports.map(r => ({ ...r, _type: 'hostel' })),
          ...academicReports.map(r => ({ ...r, _type: 'academic' })),
        ]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleDecision = async (decision) => {
    setProcessing(true);
    try {
      await api.post('/approvals/decide', {
        reportId: selected._id, reportType: selectedType, decision, note,
      });
      if (decision === 'approved') {
        setJustApproved(true);
      } else {
        setSelected(null);
        setNote('');
      }
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleSelectReport = (report, type) => {
    setSelected(report);
    setSelectedType(type);
    setJustApproved(false);
    setNote('');
  };

  const StatCard = ({ label, value, color }) => {
    const palette = {
      green:  'bg-green-50 border-green-100 text-green-700',
      purple: 'bg-purple-50 border-purple-100 text-purple-700',
      amber:  'bg-amber-50 border-amber-100 text-amber-700',
      red:    'bg-red-50 border-red-100 text-red-700',
      gray:   'bg-gray-50 border-gray-100 text-gray-700',
    };
    const cls = palette[color] || palette.gray;
    return (
      <div className={`rounded-xl p-4 border ${cls}`}>
        <p className="text-xs text-gray-500 mb-1">{label}</p>
        <p className={`text-2xl font-medium ${cls.split(' ')[2]}`}>{value ?? '—'}</p>
      </div>
    );
  };

  const ReportList = ({ reports, type }) => (
    <div className="w-72 border-r border-gray-100 overflow-y-auto flex-shrink-0 p-4">
      {loading
        ? <p className="text-xs text-gray-400">Loading...</p>
        : reports.length === 0
        ? <p className="text-xs text-gray-400">No reports awaiting final approval.</p>
        : reports.map(r => (
          <div key={r._id}
            onClick={() => handleSelectReport(r, type)}
            className={`p-4 mb-2 rounded-xl border cursor-pointer hover:border-purple-200 transition-colors
              ${selected?._id === r._id ? 'border-purple-400 bg-purple-50' : 'border-gray-100'}`}>
            <p className="text-xs font-medium mb-1 truncate">{r.title}</p>
            <p className="text-xs text-gray-500 mb-2">
              {type === 'hostel' ? `Block ${r.hostelBlock} / Rm ${r.roomNumber}` : r.department}
            </p>
            <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
              {type === 'hostel' ? 'Head porter ✓' : 'HOD ✓'}
            </span>
          </div>
        ))
      }
    </div>
  );

  const DetailPanel = () => {
    if (!selected) return (
      <div className="h-full flex items-center justify-center">
        <p className="text-sm text-gray-400">Select a report for final review</p>
      </div>
    );

    if (justApproved) return (
      <div className="max-w-md flex flex-col items-center justify-center h-full gap-4 text-center mx-auto">
        <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
          <span className="text-green-700 text-2xl">✓</span>
        </div>
        <h2 className="text-base font-medium text-gray-900">Report fully approved!</h2>
        <p className="text-sm text-gray-500 max-w-xs">
          The report has been given final approval. Download it as a PDF for your records.
        </p>
        <button
          onClick={() => generateReportPDF(selected, selectedType)}
          className="w-full h-11 bg-purple-600 hover:bg-purple-800 text-white rounded-lg
                     text-sm font-medium transition-colors flex items-center justify-center gap-2">
          ⬇ Download approved report as PDF
        </button>
        <button
          onClick={() => { setSelected(null); setJustApproved(false); setNote(''); }}
          className="text-xs text-gray-400 hover:text-gray-600 hover:underline mt-1">
          ← Back to inbox
        </button>
      </div>
    );

    return (
      <div className="max-w-lg">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-base font-medium">{selected.title}</h2>
            <p className="text-xs text-gray-500 mt-1">
              {selectedType === 'hostel'
                ? `Block ${selected.hostelBlock} / Room ${selected.roomNumber}`
                : `${selected.department} · ${selected.location}`}
            </p>
          </div>
          <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-1 rounded-full flex-shrink-0 ml-3">
            {selectedType === 'hostel' ? 'Head porter approved ✓' : 'HOD approved ✓'}
          </span>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 mb-4">
          <p className="text-xs font-medium text-gray-500 mb-2">Description</p>
          <p className="text-sm text-gray-700 leading-relaxed">{selected.description}</p>
        </div>

        {selected.checklistItems?.length > 0 && (
          <div className="bg-gray-50 rounded-xl p-4 mb-4">
            <p className="text-xs font-medium text-gray-500 mb-2">Affected items</p>
            <div className="flex flex-wrap gap-2">
              {selected.checklistItems.map(i => (
                <span key={i} className="text-xs bg-green-50 text-green-700 border border-green-100 px-2 py-1 rounded-full">{i}</span>
              ))}
            </div>
          </div>
        )}

        <div className="mb-5">
          <label className="text-xs font-medium text-purple-700 block mb-1.5">
            Final approval note (optional)
          </label>
          <textarea rows={3} value={note} onChange={e => setNote(e.target.value)}
            placeholder="Add your final comments..."
            className="w-full border border-purple-200 rounded-lg px-3 py-2 text-sm
                       focus:outline-none focus:border-purple-500 resize-none"/>
        </div>

        <div className="flex gap-3">
          <button onClick={() => handleDecision('approved')} disabled={processing}
            className="flex-1 h-10 bg-green-700 hover:bg-green-900 text-white rounded-lg
                       text-sm font-medium disabled:opacity-60 transition-colors">
            {processing ? 'Processing...' : '✅ Final approval'}
          </button>
          <button onClick={() => handleDecision('declined')} disabled={processing}
            className="flex-1 h-10 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg
                       text-sm font-medium border border-red-200 disabled:opacity-60 transition-colors">
            ✕ Decline
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-white">
      <aside className="w-52 bg-[#faf9ff] border-r border-purple-100 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-purple-100 flex items-center gap-2">
          <div className="w-6 h-6 bg-purple-700 rounded-md flex items-center justify-center">
            <span className="text-purple-100 text-xs font-bold">U</span>
          </div>
          <span className="text-sm font-medium text-purple-900">UniMaint</span>
        </div>
        <div className="p-3 border-b border-purple-100">
          <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center text-xs font-medium text-purple-800 mb-1">
            {user?.fullName?.slice(0,2).toUpperCase()}
          </div>
          <p className="text-xs font-medium truncate">{user?.fullName}</p>
          <p className="text-xs text-purple-600">Super Admin</p>
        </div>
        <nav className="flex-1 pt-2">
          <p className="text-xs text-gray-400 px-4 py-2 uppercase tracking-wider font-medium">Overview</p>
          {[
            ['dashboard', 'Dashboard',        0],
            ['analytics', 'Analytics',        0],
            ['hostel',    'Hostel reports',   hostelPending.length],
            ['academic',  'Academic reports', academicPending.length],
            ['users',     'User management',  0],
          ].map(([id, label, count]) => (
            <button key={id}
              onClick={() => { setTab(id); setSelected(null); setJustApproved(false); }}
              className={`w-full text-left flex items-center justify-between px-4 py-2 text-xs border-l-2 transition-colors
                ${tab === id ? 'text-purple-700 bg-purple-50 border-purple-700 font-medium' : 'text-gray-500 border-transparent hover:text-purple-700'}`}>
              {label}
              {count > 0 && (
                <span className="bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-full">{count}</span>
              )}
            </button>
          ))}
        </nav>
        <button onClick={() => { logout(); navigate('/login'); }}
          className="m-3 text-xs text-gray-400 hover:text-red-600 text-left px-3 py-2">
          Sign out
        </button>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="h-12 border-b border-gray-100 flex items-center px-6 flex-shrink-0 justify-between">
          <p className="text-sm font-medium">
            {tab === 'dashboard'  ? 'Admin dashboard'
              : tab === 'analytics' ? 'Analytics'
              : tab === 'hostel'    ? 'Hostel reports — final approval'
              : tab === 'academic'  ? 'Academic reports — final approval'
              : 'User management'}
          </p>
          {(tab === 'dashboard' || tab === 'analytics') && (
            <button onClick={fetchData} className="text-xs text-purple-600 hover:underline">↻ Refresh</button>
          )}
        </div>

        <div className="flex-1 overflow-hidden flex flex-col">

          {tab === 'dashboard' && (
            <div className="flex-1 overflow-y-auto p-6">
              {loading ? <p className="text-sm text-gray-400">Loading...</p> : (
                <>
                  <p className="text-xs text-gray-400 mb-5">Overview of all maintenance activity</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <StatCard label="Total reports"  value={stats?.total}      color="gray"/>
                    <StatCard label="Final approved" value={stats?.approved}   color="green"/>
                    <StatCard label="In progress"    value={stats?.inProgress} color="purple"/>
                    <StatCard label="Declined"       value={stats?.declined}   color="red"/>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div className="bg-white border border-gray-100 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-medium text-gray-700">Hostel — awaiting final approval</p>
                        <span className="text-xs bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded-full">
                          {hostelPending.length} pending
                        </span>
                      </div>
                      {hostelPending.length === 0
                        ? <p className="text-xs text-gray-400">None pending.</p>
                        : hostelPending.slice(0,3).map(r => (
                          <div key={r._id} className="flex items-center justify-between py-2 border-t border-gray-50">
                            <div>
                              <p className="text-xs font-medium truncate max-w-[140px]">{r.title}</p>
                              <p className="text-xs text-gray-400">Block {r.hostelBlock} / Rm {r.roomNumber}</p>
                            </div>
                            <button onClick={() => { handleSelectReport(r,'hostel'); setTab('hostel'); }}
                              className="text-xs bg-green-700 text-white px-3 py-1 rounded-lg hover:bg-green-900 flex-shrink-0">
                              Review
                            </button>
                          </div>
                        ))
                      }
                    </div>

                    <div className="bg-white border border-gray-100 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-medium text-gray-700">Academic — awaiting final approval</p>
                        <span className="text-xs bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded-full">
                          {academicPending.length} pending
                        </span>
                      </div>
                      {academicPending.length === 0
                        ? <p className="text-xs text-gray-400">None pending.</p>
                        : academicPending.slice(0,3).map(r => (
                          <div key={r._id} className="flex items-center justify-between py-2 border-t border-gray-50">
                            <div>
                              <p className="text-xs font-medium truncate max-w-[140px]">{r.title}</p>
                              <p className="text-xs text-gray-400">{r.department}</p>
                            </div>
                            <button onClick={() => { handleSelectReport(r,'academic'); setTab('academic'); }}
                              className="text-xs bg-purple-600 text-white px-3 py-1 rounded-lg hover:bg-purple-800 flex-shrink-0">
                              Review
                            </button>
                          </div>
                        ))
                      }
                    </div>
                  </div>

                  <div className="bg-white border border-gray-100 rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-700 mb-3">All approved reports</p>
                    {allReports.filter(r => r.status === 'final_approved').length === 0
                      ? <p className="text-xs text-gray-400">No approved reports yet.</p>
                      : allReports.filter(r => r.status === 'final_approved').map(r => (
                        <div key={r._id} className="flex items-center justify-between py-2 border-t border-gray-50">
                          <div>
                            <p className="text-xs font-medium text-gray-900">{r.title}</p>
                            <p className="text-xs text-gray-400">
                              {r._type === 'hostel'
                                ? `Block ${r.hostelBlock} / Rm ${r.roomNumber}`
                                : r.department} · {formatDate(r.createdAt)}
                            </p>
                          </div>
                          <button onClick={() => generateReportPDF(r, r._type)}
                            className="text-xs bg-purple-50 text-purple-700 border border-purple-200
                                       px-3 py-1.5 rounded-lg hover:bg-purple-100 flex-shrink-0 transition-colors">
                            ⬇ PDF
                          </button>
                        </div>
                      ))
                    }
                  </div>
                </>
              )}
            </div>
          )}

          {tab === 'hostel' && (
            <div className="flex flex-1 overflow-hidden">
              <ReportList reports={hostelPending} type="hostel" />
              <div className="flex-1 overflow-y-auto p-6"><DetailPanel /></div>
            </div>
          )}

          {tab === 'academic' && (
            <div className="flex flex-1 overflow-hidden">
              <ReportList reports={academicPending} type="academic" />
              <div className="flex-1 overflow-y-auto p-6"><DetailPanel /></div>
            </div>
          )}

          {/* ── ANALYTICS TAB */}
          {tab === 'analytics' && (
            <div className="flex-1 overflow-y-auto p-6">
              {loading ? <p className="text-sm text-gray-400">Loading charts...</p> : (
                <div className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white border border-gray-100 rounded-xl p-5">
                      <p className="text-xs font-medium text-gray-700 mb-1">Monthly report submissions</p>
                      <p className="text-xs text-gray-400 mb-4">Last 6 months — hostel vs academic</p>
                      <ResponsiveContainer width="100%" height={220}>
                        <LineChart data={monthlyTrend} margin={{ top:5, right:10, left:-20, bottom:5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                          <XAxis dataKey="month" tick={{ fontSize:11 }} axisLine={false} tickLine={false}/>
                          <YAxis tick={{ fontSize:11 }} axisLine={false} tickLine={false} allowDecimals={false}/>
                          <Tooltip contentStyle={{ fontSize:12, borderRadius:8, border:'0.5px solid #e0e0da' }}/>
                          <Legend wrapperStyle={{ fontSize:11 }}/>
                          <Line type="monotone" dataKey="Hostel"   stroke={COLORS.green}  strokeWidth={2} dot={{ r:3 }} activeDot={{ r:5 }}/>
                          <Line type="monotone" dataKey="Academic" stroke={COLORS.purple} strokeWidth={2} dot={{ r:3 }} activeDot={{ r:5 }}/>
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="bg-white border border-gray-100 rounded-xl p-5">
                      <p className="text-xs font-medium text-gray-700 mb-1">Report status breakdown</p>
                      <p className="text-xs text-gray-400 mb-4">All reports by current status</p>
                      {stats?.total === 0
                        ? <div className="h-[220px] flex items-center justify-center"><p className="text-xs text-gray-400">No reports yet</p></div>
                        : (
                          <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                              <Pie data={statusBreakdown.filter(d => d.value > 0)} cx="50%" cy="50%"
                                innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                                {statusBreakdown.map((entry, i) => <Cell key={i} fill={entry.color}/>)}
                              </Pie>
                              <Tooltip contentStyle={{ fontSize:12, borderRadius:8, border:'0.5px solid #e0e0da' }}/>
                            </PieChart>
                          </ResponsiveContainer>
                        )
                      }
                      <div className="flex flex-wrap gap-3 mt-2 justify-center">
                        {statusBreakdown.map(s => (
                          <div key={s.name} className="flex items-center gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }}></div>
                            <span className="text-xs text-gray-600">{s.name} ({s.value})</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="bg-white border border-gray-100 rounded-xl p-5">
                    <p className="text-xs font-medium text-gray-700 mb-1">Track comparison</p>
                    <p className="text-xs text-gray-400 mb-4">Hostel vs academic — pending, approved and declined</p>
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={trackComparison} margin={{ top:5, right:10, left:-20, bottom:5 }} barSize={40}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false}/>
                        <XAxis dataKey="track" tick={{ fontSize:12 }} axisLine={false} tickLine={false}/>
                        <YAxis tick={{ fontSize:11 }} axisLine={false} tickLine={false} allowDecimals={false}/>
                        <Tooltip contentStyle={{ fontSize:12, borderRadius:8, border:'0.5px solid #e0e0da' }} cursor={{ fill:'#f9f9f9' }}/>
                        <Legend wrapperStyle={{ fontSize:11 }}/>
                        <Bar dataKey="Pending"  fill={COLORS.amber}  radius={[4,4,0,0]}/>
                        <Bar dataKey="Approved" fill={COLORS.green}  radius={[4,4,0,0]}/>
                        <Bar dataKey="Declined" fill={COLORS.red}    radius={[4,4,0,0]}/>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatCard label="Hostel reports"   value={stats?.hostelTotal}   color="green"  />
                    <StatCard label="Academic reports" value={stats?.academicTotal} color="purple" />
                    <StatCard label="Approval rate"    value={stats?.total > 0 ? `${Math.round((stats.approved / stats.total) * 100)}%` : '—'} color="green"/>
                    <StatCard label="Awaiting action"  value={(hostelPending.length + academicPending.length)} color="amber"/>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── USERS TAB */}
          {tab === 'users' && <UserManagement />}

        </div>
      </div>
    </div>
  );
}