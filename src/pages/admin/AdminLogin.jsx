import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAdmins } from '../../data/store'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 900))
    const accounts = getAdmins()
    const account = accounts.find(a => a.email === form.email && a.password === form.password)
    if (account) {
      localStorage.setItem('ascend_admin', JSON.stringify({ role: 'admin', college: account.college, name: account.name, fullName: account.fullName, email: form.email }))
      navigate('/admin')
    } else {
      setError('Invalid credentials. Contact the Super Admin if you need access.')
    }
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F5F0E8', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', fontFamily: "'Poppins', system-ui, sans-serif" }}>
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-80px', left: '-80px', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,105,20,0.08), transparent)', filter: 'blur(60px)' }}/>
        <div style={{ position: 'absolute', bottom: '-80px', right: '-80px', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,105,20,0.05), transparent)', filter: 'blur(60px)' }}/>
      </div>

      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'linear-gradient(135deg, #6B4E10, #8B6914)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
              </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ color: '#8B6914', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '2px', textTransform: 'uppercase' }}>ASCEND · Admin Portal</div>
              <div style={{ color: '#6B5D4F', fontSize: '0.7rem' }}>College Administrator Access</div>
            </div>
          </div>
          <h1 style={{ color: '#1C1209', fontSize: '1.75rem', fontWeight: 800, margin: 0 }}>College Admin Login</h1>
          <p style={{ color: '#6B5D4F', fontSize: '0.85rem', marginTop: '6px' }}>Sign in with credentials provided by Super Admin</p>
        </div>

        <div style={{ background: '#FFFFFF', border: '1px solid rgba(139,105,20,0.15)', borderRadius: '20px', padding: '32px', boxShadow: '0 8px 40px rgba(0,0,0,0.08)' }}>
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', color: '#6B5D4F', fontSize: '0.8rem', fontWeight: 600, marginBottom: '6px' }}>Email</label>
              <input
                type="email" value={form.email} required
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="your@college.edu.bt"
                style={{ width: '100%', padding: '12px 14px', background: '#FFFFFF', border: '1px solid rgba(139,105,20,0.25)', borderRadius: '10px', color: '#1C1209', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}
                onFocus={e => e.target.style.borderColor = '#8B6914'}
                onBlur={e => e.target.style.borderColor = 'rgba(139,105,20,0.25)'}
              />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', color: '#6B5D4F', fontSize: '0.8rem', fontWeight: 600, marginBottom: '6px' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPw ? 'text' : 'password'} value={form.password} required
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="••••••••••"
                  style={{ width: '100%', padding: '12px 40px 12px 14px', background: '#FFFFFF', border: '1px solid rgba(139,105,20,0.25)', borderRadius: '10px', color: '#1C1209', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}
                  onFocus={e => e.target.style.borderColor = '#8B6914'}
                  onBlur={e => e.target.style.borderColor = 'rgba(139,105,20,0.25)'}
                />
                <button type="button" onClick={() => setShowPw(p => !p)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#6B5D4F', cursor: 'pointer', fontSize: '0.9rem' }}>
                  {showPw ? <svg width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24'/><line x1='1' y1='1' x2='23' y2='23'/></svg> : <svg width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z'/><circle cx='12' cy='12' r='3'/></svg>}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '8px', padding: '10px 14px', color: '#991B1B', fontSize: '0.8rem', marginBottom: '16px' }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              style={{ width: '100%', padding: '14px', background: loading ? '#8B6914' : 'linear-gradient(135deg, #6B4E10, #8B6914)', border: 'none', borderRadius: '12px', color: 'white', fontWeight: 700, fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.2s', fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(139,105,20,0.25)', opacity: loading ? 0.8 : 1 }}>
              {loading ? 'Signing in…' : 'Sign In to Admin Portal'}
            </button>
          </form>
        </div>

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <a href="/" style={{ color: '#8B6914', fontSize: '0.78rem', textDecoration: 'none' }}>← Back to ASCEND</a>
        </div>
      </div>
    </div>
  )
}
