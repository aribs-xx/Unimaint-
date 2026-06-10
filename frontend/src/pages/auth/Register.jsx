import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const ROLES = [
  { value: 'student', label: 'Student' },
  { value: 'staff',   label: 'Staff / Lecturer' },
];

export default function Register() {
  const [form, setForm]       = useState({
    fullName: '', email: '', password: '',
    role: 'student', registrationCode: '',
  });
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const navigate = useNavigate();

  const handleRoleChange = (role) => {
    setForm({ ...form, role, registrationCode: '' });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await api.post('/auth/register', form);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div className="min-h-screen flex items-center justify-center bg-[#f9faf7]">
      <div className="text-center">
        <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <span className="text-green-700 text-2xl">✓</span>
        </div>
        <h2 className="text-lg font-medium text-gray-900 mb-1">Account created!</h2>
        <p className="text-sm text-gray-500">Redirecting you to login...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f9faf7] p-6 relative">
  {/* Watermark background */}
  <div
    className="fixed inset-0 pointer-events-none z-0"
    style={{
      backgroundImage: 'url(/mtu2.jpg)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      opacity: 0.15,
    }}
  />
  <div className="relative z-10 w-full max-w-md mx-auto">
    </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 w-full max-w-md">

        {/* Logo */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-7 h-7 bg-green-700 rounded-lg flex items-center justify-center">
            <span className="text-green-100 text-xs font-bold">U</span>
          </div>
          <span className="font-medium text-green-900 text-sm">UniMaint</span>
        </div>

        <h1 className="text-xl font-medium text-gray-900 mb-1">Create your account</h1>
        <p className="text-sm text-gray-500 mb-6">Fill in your details to get started</p>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Role selection — toggle buttons */}
          <div>
            <label className="text-xs font-medium text-green-700 block mb-1.5">I am a</label>
            <div className="flex gap-3">
              {ROLES.map(r => (
                <button key={r.value} type="button"
                  onClick={() => handleRoleChange(r.value)}
                  className={`flex-1 h-10 rounded-lg text-sm font-medium border transition-colors
                    ${form.role === r.value
                      ? 'bg-green-700 text-white border-green-700'
                      : 'bg-white text-gray-500 border-gray-200 hover:border-green-300'}`}>
                  {r.value === 'student' ? '🎓 Student' : '👨‍🏫 Staff'}
                </button>
              ))}
            </div>
          </div>

          {/* Full name */}
          <div>
            <label className="text-xs font-medium text-green-700 block mb-1.5">Full name</label>
            <input required value={form.fullName}
              onChange={e => setForm({...form, fullName: e.target.value})}
              placeholder="e.g. Chukwuemeka Olu"
              className="w-full h-10 border border-green-200 rounded-lg px-3 text-sm
                         focus:outline-none focus:border-green-600"/>
          </div>

          {/* Email */}
          <div>
            <label className="text-xs font-medium text-green-700 block mb-1.5">Email address</label>
            <input type="email" required value={form.email}
              onChange={e => setForm({...form, email: e.target.value})}
              placeholder="you@university.edu"
              className="w-full h-10 border border-green-200 rounded-lg px-3 text-sm
                         focus:outline-none focus:border-green-600"/>
          </div>

          {/* Password */}
          <div>
            <label className="text-xs font-medium text-green-700 block mb-1.5">Password</label>
            <input type="password" required value={form.password}
              onChange={e => setForm({...form, password: e.target.value})}
              placeholder="Minimum 6 characters"
              className="w-full h-10 border border-green-200 rounded-lg px-3 text-sm
                         focus:outline-none focus:border-green-600"/>
          </div>

          {/* Staff registration code — only shows for staff */}
          {form.role === 'staff' && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-start gap-2 mb-3">
                <span className="text-amber-600 text-base">🔐</span>
                <div>
                  <p className="text-xs font-medium text-amber-800">Staff registration code required</p>
                  <p className="text-xs text-amber-600 mt-0.5">
                    Contact your department administrator or the UniMaint Super Admin to obtain your staff registration code.
                  </p>
                </div>
              </div>
              <label className="text-xs font-medium text-amber-700 block mb-1.5">
                Enter staff registration code *
              </label>
              <div className="relative">
                <input
                  type={showCode ? 'text' : 'password'}
                  required={form.role === 'staff'}
                  value={form.registrationCode}
                  onChange={e => setForm({...form, registrationCode: e.target.value})}
                  placeholder="Enter the code provided to you"
                  className="w-full h-10 border border-amber-300 rounded-lg px-3 pr-10 text-sm
                             focus:outline-none focus:border-amber-500 bg-white"/>
                <button type="button" onClick={() => setShowCode(!showCode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-400 hover:text-amber-600 text-sm">
                  {showCode ? '🙈' : '👁'}
                </button>
              </div>
            </div>
          )}

          {/* Submit */}
          <button type="submit" disabled={loading}
            className="w-full h-10 bg-green-700 hover:bg-green-900 text-white rounded-lg
                       text-sm font-medium disabled:opacity-60 transition-colors">
            {loading ? 'Creating account...' : 'Create account →'}
          </button>
        </form>

        <p className="text-xs text-gray-500 text-center mt-5">
          Already have an account?{' '}
          <span onClick={() => navigate('/login')}
            className="text-green-700 font-medium cursor-pointer hover:underline">
            Sign in here
          </span>
        </p>
      </div>
    </div>
  );
}