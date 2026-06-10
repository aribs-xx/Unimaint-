import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getRoleRoute } from '../../utils/roleRedirect';
import api from '../../api/axios';

export default function Login() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPw, setShowPw]     = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

 const handleSubmit = async (e) => {
  e.preventDefault();
  setError(''); setLoading(true);
  try {
    const { data } = await api.post('/auth/login', { email, password });
    console.log('Full response:', data);
    console.log('Token:', data?.data?.token);      
    console.log('User:', data?.data?.user); 
    login(data.data.token, data.data.user);
    navigate(getRoleRoute(data.data.user.role));
  } catch (err) {
    setError(err.response?.data?.message || 'Login failed. Please try again.');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen grid md:grid-cols-2 relative">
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
     <div className="contents relative z-10">
  </div>  
      {/* Left panel */}
      <div className="hidden md:flex flex-col justify-between bg-[#f9faf7] border-r border-green-100 p-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-green-700 rounded-lg flex items-center justify-center">
            <span className="text-green-100 text-sm font-bold">U</span>
          </div>
          <span className="font-medium text-green-900">UniMaint</span>
        </div>
        <div>
          <p className="text-2xl font-medium text-gray-900 leading-snug mb-3">
            Maintenance requests,<br/>
            <span className="text-green-700">tracked end-to-end</span>
          </p>
          <p className="text-sm text-gray-500 leading-relaxed mb-6">
            One platform for students, staff, porters, and administrators.
          </p>
          <div className="flex flex-wrap gap-2">
            {['Student','Porter','Head Porter','Staff','HOD','Super Admin'].map(r => (
              <span key={r} className="text-xs px-3 py-1 rounded-full border border-green-200 bg-green-50 text-green-800">{r}</span>
            ))}
          </div>
        </div>
        <p className="text-xs text-gray-400">© 2025 UniMaint · Final year project</p>
      </div>

      {/* Right panel */}
      <div className="flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-sm">
          <h1 className="text-xl font-medium text-gray-900 mb-1">Welcome back</h1>
          <p className="text-sm text-gray-500 mb-8">Sign in to your portal to continue</p>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-green-700 block mb-1.5">Email address</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full h-10 border border-green-200 rounded-lg px-3 text-sm focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-50"/>
            </div>
            <div>
              <label className="text-xs font-medium text-green-700 block mb-1.5">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} required value={password}
                  onChange={e => setPassword(e.target.value)} placeholder="Enter your password"
                  className="w-full h-10 border border-green-200 rounded-lg px-3 pr-10 text-sm focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-50"/>
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-700 text-sm">
                  {showPw ? '🙈' : '👁'}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full h-10 bg-green-700 hover:bg-green-900 text-white rounded-lg text-sm font-medium disabled:opacity-60 transition-colors">
              {loading ? 'Signing in...' : 'Sign in →'}
            </button>
          </form>

          <p className="text-xs text-gray-500 text-center mt-6">
            Don't have an account?{' '}
            <span onClick={() => navigate('/register')} className="text-green-700 font-medium cursor-pointer hover:underline">
              Register here
            </span>
          </p>
          <p className="text-xs text-gray-400 text-center mt-2">
            <span onClick={() => navigate('/')} className="cursor-pointer hover:underline">← Back to home</span>
          </p>
        </div>
      </div>
    </div>
  );
}
