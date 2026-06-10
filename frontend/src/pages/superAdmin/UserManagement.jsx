import { useState, useEffect } from 'react';
import api from '../../api/axios';
import Spinner    from '../../components/shared/Spinner';
import EmptyState from '../../components/shared/EmptyState';
import Toast      from '../../components/shared/Toast';
import useToast   from '../../hooks/useToast';

const ROLES = [
  { value: 'porter',      label: 'Porter' },
  { value: 'head_porter', label: 'Head Porter' },
  { value: 'hod',         label: 'HOD / College Admin' },
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'student',     label: 'Student' },
  { value: 'staff',       label: 'Staff / Lecturer' },
];

const ROLE_STYLE = {
  student:     'bg-green-50 text-green-700 border-green-200',
  porter:      'bg-green-50 text-green-700 border-green-200',
  head_porter: 'bg-green-50 text-green-700 border-green-200',
  staff:       'bg-purple-50 text-purple-700 border-purple-200',
  hod:         'bg-purple-50 text-purple-700 border-purple-200',
  super_admin: 'bg-gray-100 text-gray-700 border-gray-200',
};

const ROLE_LABEL = {
  student:     'Student',
  porter:      'Porter',
  head_porter: 'Head Porter',
  staff:       'Staff',
  hod:         'HOD',
  super_admin: 'Super Admin',
};

export default function UserManagement() {
  const [tab, setTab]           = useState('all');
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [search, setSearch]     = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [form, setForm]         = useState({
    fullName: '', email: '', password: '', role: 'porter', department: '',
  });
  const [submitting, setSubmitting]   = useState(false);
  const [recentlyAdded, setRecentlyAdded] = useState([]);
  const { toast, showToast, hideToast } = useToast();

  const fetchUsers = () => {
    setLoading(true);
    api.get('/users')
      .then(res => setUsers(res.data.data.users))
      .catch(() => showToast('Failed to load users', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/users', form);
      const newUser = res.data.data.user;
      showToast(`${form.fullName} added successfully!`, 'success');
      setRecentlyAdded(prev => [{ ...newUser, createdAt: new Date() }, ...prev]);
      setShowForm(false);
      setForm({ fullName:'', email:'', password:'', role:'porter', department:'' });
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create user', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (user) => {
    try {
      await api.patch(`/users/${user._id}/toggle`);
      showToast(`${user.fullName} ${user.isActive ? 'deactivated' : 'activated'}`, 'info');
      fetchUsers();
    } catch (err) {
      showToast('Failed to update user', 'error');
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete ${user.fullName}? This cannot be undone.`)) return;
    setDeleting(user._id);
    try {
      await api.delete(`/users/${user._id}`);
      showToast(`${user.fullName} deleted`, 'info');
      setRecentlyAdded(prev => prev.filter(u => u.id !== user._id));
      fetchUsers();
    } catch (err) {
      showToast('Failed to delete user', 'error');
    } finally {
      setDeleting(null);
    }
  };

  // Filter users based on search and role
  const filteredUsers = users.filter(u => {
    const matchSearch = u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
                        u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole   = filterRole === 'all' || u.role === filterRole;
    return matchSearch && matchRole;
  });

  const [staffCode, setStaffCode]       = useState('');
const [newCode, setNewCode]           = useState('');
const [codeLoading, setCodeLoading]   = useState(false);
const [showStaffCode, setShowStaffCode] = useState(false);

useEffect(() => {
  api.get('/users/staff-code')
    .then(res => setStaffCode(res.data.data.code))
    .catch(() => {});
}, []);

const handleUpdateCode = async () => {
  if (!newCode.trim()) return;
  setCodeLoading(true);
  try {
    await api.patch('/users/staff-code', { code: newCode });
    setStaffCode(newCode);
    setNewCode('');
    showToast('Staff registration code updated!', 'success');
  } catch (err) {
    showToast('Failed to update code', 'error');
  } finally {
    setCodeLoading(false);
  }
};

  // Group users by role for stats
  const roleCounts = ROLES.reduce((acc, r) => {
    acc[r.value] = users.filter(u => u.role === r.value).length;
    return acc;
  }, {});

  return (
    <div className="flex-1 overflow-y-auto p-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast}/>}

    {/* Staff Registration Code Card */}
<div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5">
  <div className="flex items-center justify-between mb-3">
    <div className="flex items-center gap-2">
      <span className="text-lg">🔐</span>
      <div>
        <p className="text-xs font-medium text-amber-800">Staff registration code</p>
        <p className="text-xs text-amber-600">Share this code only with legitimate staff members</p>
      </div>
    </div>
    <div className="flex items-center gap-2">
      <span className={`font-mono text-sm font-bold tracking-widest ${showStaffCode ? 'text-amber-800' : 'text-amber-200 bg-amber-200 rounded px-1 select-none'}`}>
        {showStaffCode ? staffCode : '••••••••••••'}
      </span>
      <button onClick={() => setShowStaffCode(!showStaffCode)}
        className="text-amber-500 hover:text-amber-700 text-sm">
        {showStaffCode ? '🙈' : '👁'}
      </button>
      {showStaffCode && (
        <button
          onClick={() => { navigator.clipboard.writeText(staffCode); showToast('Code copied!', 'success'); }}
          className="text-xs bg-amber-100 text-amber-700 border border-amber-300 px-2 py-1 rounded-lg hover:bg-amber-200">
          Copy
        </button>
      )}
    </div>
  </div>
  <div className="flex gap-2">
    <input value={newCode} onChange={e => setNewCode(e.target.value)}
      placeholder="Enter new code to update..."
      className="flex-1 h-8 border border-amber-300 rounded-lg px-3 text-xs focus:outline-none focus:border-amber-500 bg-white"/>
    <button onClick={handleUpdateCode} disabled={codeLoading || !newCode.trim()}
      className="text-xs bg-amber-500 hover:bg-amber-600 text-white px-4 py-1.5 rounded-lg disabled:opacity-50 transition-colors">
      {codeLoading ? 'Updating...' : 'Update code'}
    </button>
  </div>
</div>

      {/* Stats row */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-6">
        {ROLES.map(r => (
          <div key={r.value}
            onClick={() => setFilterRole(filterRole === r.value ? 'all' : r.value)}
            className={`rounded-xl p-3 border cursor-pointer transition-colors text-center
              ${filterRole === r.value ? 'border-purple-400 bg-purple-50' : 'border-gray-100 bg-white hover:border-purple-200'}`}>
            <p className="text-lg font-medium text-gray-900">{roleCounts[r.value] || 0}</p>
            <p className="text-xs text-gray-500 mt-0.5">{r.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {[['all','All users'],['history','Recently added']].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`px-3 py-1.5 text-xs rounded-md transition-colors
                ${tab === id ? 'bg-white text-gray-900 shadow-sm font-medium' : 'text-gray-500 hover:text-gray-700'}`}>
              {label}
              {id === 'history' && recentlyAdded.length > 0 && (
                <span className="ml-1.5 bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full">
                  {recentlyAdded.length}
                </span>
              )}
            </button>
          ))}
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="text-xs bg-purple-600 hover:bg-purple-800 text-white px-4 py-2
                     rounded-lg transition-colors">
          {showForm ? '✕ Cancel' : '+ Add user'}
        </button>
      </div>

      {/* Create user form */}
      {showForm && (
        <div className="bg-white border border-purple-100 rounded-xl p-5 mb-5">
          <p className="text-xs font-medium text-gray-700 mb-4">Create new user account</p>
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-purple-700 font-medium block mb-1">Full name *</label>
                <input required value={form.fullName}
                  onChange={e => setForm({...form, fullName: e.target.value})}
                  placeholder="e.g. John Eze"
                  className="w-full h-9 border border-purple-200 rounded-lg px-3 text-xs focus:outline-none focus:border-purple-500"/>
              </div>
              <div>
                <label className="text-xs text-purple-700 font-medium block mb-1">Email *</label>
                <input required type="email" value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})}
                  placeholder="user@university.edu"
                  className="w-full h-9 border border-purple-200 rounded-lg px-3 text-xs focus:outline-none focus:border-purple-500"/>
              </div>
              <div>
                <label className="text-xs text-purple-700 font-medium block mb-1">Password *</label>
                <input required type="password" value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  placeholder="Minimum 6 characters"
                  className="w-full h-9 border border-purple-200 rounded-lg px-3 text-xs focus:outline-none focus:border-purple-500"/>
              </div>
              <div>
                <label className="text-xs text-purple-700 font-medium block mb-1">Role *</label>
                <select value={form.role}
                  onChange={e => setForm({...form, role: e.target.value})}
                  className="w-full h-9 border border-purple-200 rounded-lg px-3 text-xs focus:outline-none focus:border-purple-500 bg-white">
                  {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-xs text-purple-700 font-medium block mb-1">Department (optional)</label>
                <input value={form.department}
                  onChange={e => setForm({...form, department: e.target.value})}
                  placeholder="e.g. Computer Science"
                  className="w-full h-9 border border-purple-200 rounded-lg px-3 text-xs focus:outline-none focus:border-purple-500"/>
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button type="submit" disabled={submitting}
                className="px-5 py-2 text-xs bg-purple-600 hover:bg-purple-800 text-white
                           rounded-lg disabled:opacity-60 transition-colors flex items-center gap-2">
                {submitting ? <Spinner size="sm" color="white"/> : 'Create account'}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="px-5 py-2 text-xs border border-gray-200 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ALL USERS TAB */}
      {tab === 'all' && (
        <>
          {/* Search and filter */}
          <div className="flex gap-3 mb-4">
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="flex-1 h-9 border border-gray-200 rounded-lg px-3 text-xs focus:outline-none focus:border-purple-400"/>
            <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
              className="h-9 border border-gray-200 rounded-lg px-3 text-xs focus:outline-none focus:border-purple-400 bg-white">
              <option value="all">All roles</option>
              {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
            <button onClick={fetchUsers} className="text-xs text-purple-600 hover:underline px-2">↻</button>
          </div>

          {loading
            ? <div className="flex items-center justify-center h-32"><Spinner color="purple"/></div>
            : filteredUsers.length === 0
            ? <EmptyState icon="👥" title="No users found" subtitle="Try adjusting your search or filter."/>
            : (
              <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left px-4 py-3 font-medium text-purple-700">Name</th>
                      <th className="text-left px-4 py-3 font-medium text-purple-700">Email</th>
                      <th className="text-left px-4 py-3 font-medium text-purple-700">Role</th>
                      <th className="text-left px-4 py-3 font-medium text-purple-700">Status</th>
                      <th className="text-left px-4 py-3 font-medium text-purple-700">Joined</th>
                      <th className="text-left px-4 py-3 font-medium text-purple-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(u => (
                      <tr key={u._id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-900">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center
                                            justify-center text-purple-700 text-xs font-medium flex-shrink-0">
                              {u.fullName?.slice(0,2).toUpperCase()}
                            </div>
                            {u.fullName}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-500">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full border capitalize
                            ${ROLE_STYLE[u.role] || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
                            {ROLE_LABEL[u.role] || u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full border
                            ${u.isActive ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                            {u.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-400">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button onClick={() => handleToggle(u)}
                              className={`text-xs px-2 py-1 rounded border transition-colors
                                ${u.isActive
                                  ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                                  : 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'}`}>
                              {u.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button onClick={() => handleDelete(u)} disabled={deleting === u._id}
                              className="text-xs px-2 py-1 rounded border bg-red-50 text-red-700
                                         border-red-200 hover:bg-red-100 disabled:opacity-60">
                              {deleting === u._id ? '...' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="px-4 py-2 border-t border-gray-50 bg-gray-50">
                  <p className="text-xs text-gray-400">{filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} shown</p>
                </div>
              </div>
            )
          }
        </>
      )}

      {/* RECENTLY ADDED TAB */}
      {tab === 'history' && (
        <div>
          {recentlyAdded.length === 0
            ? <EmptyState icon="📋" title="No users added this session" subtitle="Users you create during this session will appear here."/>
            : (
              <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-50 bg-purple-50">
                  <p className="text-xs text-purple-700 font-medium">
                    {recentlyAdded.length} user{recentlyAdded.length !== 1 ? 's' : ''} added this session
                  </p>
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left px-4 py-3 font-medium text-purple-700">Name</th>
                      <th className="text-left px-4 py-3 font-medium text-purple-700">Email</th>
                      <th className="text-left px-4 py-3 font-medium text-purple-700">Role</th>
                      <th className="text-left px-4 py-3 font-medium text-purple-700">Added at</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentlyAdded.map((u, i) => (
                      <tr key={i} className="border-t border-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-900">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-green-100 flex items-center
                                            justify-center text-green-700 text-xs font-medium">
                              {u.fullName?.slice(0,2).toUpperCase()}
                            </div>
                            {u.fullName}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-500">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full border capitalize
                            ${ROLE_STYLE[u.role] || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
                            {ROLE_LABEL[u.role] || u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-400">
                          {new Date(u.createdAt).toLocaleTimeString()}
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
  );
}