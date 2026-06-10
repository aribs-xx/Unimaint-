import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-white relative">
  {/* Watermark background */}
  <div
    className="fixed inset-0 pointer-events-none z-0"
    style={{
      backgroundImage: 'url(/mtu.jpg)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      opacity: 0.15,
    }}
  />
  {/* All existing content wrapped in relative z-10 */}
  <div className="relative z-10">
  </div> {/* closes min-h-screen */}
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-4 border-b border-green-100">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-green-700 rounded-lg flex items-center justify-center">
            <span className="text-green-100 text-xs font-bold">U</span>
          </div>
          <span className="font-medium text-green-900 text-sm">UniMaint</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/login')}
            className="text-sm text-green-700 px-4 py-2 rounded-lg border border-green-200 hover:bg-green-50 transition-colors">
            Log in
          </button>
          <button onClick={() => navigate('/register')}
            className="text-sm text-white px-4 py-2 rounded-lg bg-green-700 hover:bg-green-900 transition-colors">
            Get started
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="text-center py-20 px-6">
        <div className="inline-flex items-center gap-2 bg-green-50 text-green-800 text-xs px-3 py-1.5 rounded-full border border-green-200 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-green-600 inline-block"></span>
          University infrastructure management
        </div>
        <h1 className="text-4xl font-medium text-gray-900 mb-4 leading-tight">
          Maintenance requests,<br/>
          <span className="text-green-700">tracked end-to-end</span>
        </h1>
        <p className="text-gray-500 max-w-md mx-auto mb-8 leading-relaxed text-sm">
          UniMaint connects students, staff, porters, and administrators on one platform — so no maintenance request ever falls through the cracks.
        </p>
        <div className="flex justify-center gap-3 flex-wrap">
          <button onClick={() => navigate('/register')}
            className="px-6 py-2.5 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-900 transition-colors">
            Submit a report
          </button>
          <button onClick={() => navigate('/login')}
            className="px-6 py-2.5 bg-purple-50 text-purple-700 rounded-lg text-sm font-medium border border-purple-200 hover:bg-purple-100 transition-colors">
            Sign in to portal →
          </button>
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-3 border-t border-b border-green-100 text-center">
        {[['6','User roles'],['2','Report tracks'],['100%','Approval transparency']].map(([n,l]) => (
          <div key={l} className="py-6 border-r border-green-100 last:border-r-0">
            <div className="text-2xl font-medium text-green-700">{n}</div>
            <div className="text-xs text-gray-500 mt-1">{l}</div>
          </div>
        ))}
      </div>

      {/* Features */}
      <section className="py-16 px-8">
        <h2 className="text-xl font-medium text-center text-gray-900 mb-10">Everything you need</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {[
            { title:'Structured reports', desc:'Checklists and photo uploads ensure every report has enough detail for action.', color:'green' },
            { title:'Multi-level approvals', desc:'Reports flow automatically through Porter → Head Porter → Admin or HOD → Admin.', color:'purple' },
            { title:'Real-time notifications', desc:'Students and staff are notified at every stage of their report.', color:'green' },
            { title:'Role-based access', desc:'Each of 6 roles sees only their own portal and data. Fully secured.', color:'purple' },
            { title:'Analytics dashboard', desc:'Super admins see a live overview of all reports across the university.', color:'green' },
            { title:'PDF export', desc:'Approved reports can be downloaded as formatted PDF documents.', color:'purple' },
          ].map(f => (
            <div key={f.title} className={`border rounded-xl p-5 ${f.color==='green' ? 'border-green-100 bg-green-50/30' : 'border-purple-100 bg-purple-50/30'}`}>
              <h3 className="text-sm font-medium text-gray-900 mb-2">{f.title}</h3>
              <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#f9faf7] border-t border-green-100 py-14 text-center px-6">
        <h2 className="text-xl font-medium text-gray-900 mb-3">Ready to get started?</h2>
        <p className="text-sm text-gray-500 mb-6">Create your account and access your portal in seconds.</p>
        <button onClick={() => navigate('/register')}
          className="px-8 py-3 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-900 transition-colors">
          Create account →
        </button>
      </section>

      {/* Footer */}
      <footer className="flex items-center justify-between px-8 py-5 border-t border-gray-100">
        <span className="text-xs text-gray-400">© 2025 UniMaint · Final year project</span>
        <button onClick={() => navigate('/login')} className="text-xs text-green-700 hover:underline">Go to login →</button>
      </footer>
    </div>
  );
}
