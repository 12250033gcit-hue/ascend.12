import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import logo from '../logo.png'

const GOLD = '#aa8453'

const Eye = ({ open }) => open
  ? <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
  : <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>

const LeftPanel = () => (
  <div className="hidden lg:flex" style={{
    width: '44%', minHeight: '100vh', flexDirection: 'column', justifyContent: 'space-between',
    backgroundImage: 'linear-gradient(160deg, rgba(26,14,4,0.52) 0%, rgba(61,36,8,0.45) 55%, rgba(107,66,24,0.42) 100%), url(/assets/auth-bg.jpg.jpeg)',
    backgroundSize: 'cover', backgroundPosition: 'center',
    padding: '48px 44px', position: 'relative', overflow: 'hidden',
  }}>
    <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '320px', height: '320px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(170,132,83,0.18), transparent)', pointerEvents: 'none' }} />
    <div style={{ position: 'absolute', bottom: '-80px', left: '-40px', width: '280px', height: '280px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(170,132,83,0.12), transparent)', pointerEvents: 'none' }} />

    <div>
      <img src={logo} alt="ASCEND" style={{ height: '64px', width: 'auto', objectFit: 'contain', filter: 'brightness(0) invert(1)', opacity: 0.92 }} />
    </div>

    <div style={{ position: 'relative', zIndex: 1, background: 'rgba(10,5,0,0.25)', backdropFilter: 'blur(4px)', borderRadius: '16px', padding: '24px 20px' }}>
      <div style={{ display: 'inline-block', background: 'rgba(170,132,83,0.25)', border: '1px solid rgba(170,132,83,0.5)', borderRadius: '20px', padding: '4px 14px', marginBottom: '20px' }}>
        <span style={{ color: '#e8c97a', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Welcome Back</span>
      </div>
      <h2 style={{ color: '#ffffff', fontSize: '2rem', fontWeight: 800, lineHeight: 1.25, marginBottom: '12px', fontFamily: 'Georgia, serif', textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}>
        Continue Your<br />Education Journey
      </h2>
      <p style={{ color: 'rgba(255,245,225,0.85)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '24px', textShadow: '0 1px 6px rgba(0,0,0,0.5)' }}>
        Sign in to explore colleges, apply for scholarships, and never miss a deadline.
      </p>
      <div style={{ borderTop: '1px solid rgba(170,132,83,0.3)', paddingTop: '16px' }}>
        <p style={{ color: '#e8c97a', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '10px' }}>Quick Access</p>
        {[
          'View application status in real-time',
          'Browse available scholarships',
          'Check merit rankings',
          'Update your profile & documents',
        ].map(item => (
          <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#e8c97a', flexShrink: 0 }} />
            <span style={{ color: 'rgba(255,245,225,0.92)', fontSize: '0.83rem', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>{item}</span>
          </div>
        ))}
      </div>
    </div>

    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <div style={{ height: '1px', flex: 1, background: 'rgba(170,132,83,0.4)' }} />
      <span style={{ color: 'rgba(255,245,225,0.85)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>Royal University of Bhutan</span>
      <div style={{ height: '1px', flex: 1, background: 'rgba(170,132,83,0.4)' }} />
    </div>
  </div>
)

export default function Login() {
  const navigate = useNavigate()
  const { loginWithCredentials } = useAuth()
  const [email, setEmail]     = useState('')
  const [pw, setPw]           = useState('')
  const [showPw, setShowPw]   = useState(false)
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    if (!email || !pw) { setError('Please fill in all fields'); return }
    if (pw.length < 8) { setError('Password too short — must be at least 8 characters'); return }
    setLoading(true)
    await new Promise(r => setTimeout(r, 600))
    try { loginWithCredentials(email, pw); navigate('/home') }
    catch(err) { setError(err.message || 'Invalid email or password.') }
    setLoading(false)
  }

  const inputStyle = {
    width: '100%', padding: '13px 16px', fontSize: '0.9rem',
    background: '#faf8f5', border: '1.5px solid #e0d9cf', borderRadius: '12px',
    color: '#1a0e04', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', transition: 'border-color 0.2s',
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#f5f0e8' }}>
      <LeftPanel />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', minHeight: '100vh', overflowY: 'auto', position: 'relative' }}>
        {/* Back to landing */}
        <button onClick={() => navigate('/')} style={{ position: 'absolute', top: '24px', left: '24px', display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: '1px solid #e0d9cf', borderRadius: '20px', padding: '6px 14px', cursor: 'pointer', color: '#7a6a5a', fontSize: '0.8rem', fontWeight: 500, fontFamily: 'inherit', transition: 'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#f0ece4'; e.currentTarget.style.color = '#1a0e04' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#7a6a5a' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
          Back
        </button>

        <div className="lg:hidden mb-8">
          <img src={logo} alt="ASCEND" style={{ height: '56px', objectFit: 'contain' }} />
        </div>

        <div style={{ width: '100%', maxWidth: '400px' }}>
          <div style={{ marginBottom: '28px' }}>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1a0e04', marginBottom: '6px', fontFamily: 'Georgia, serif' }}>Sign In</h1>
            <p style={{ fontSize: '0.87rem', color: '#7a6a5a', lineHeight: 1.5 }}>Enter your email and password to continue</p>
          </div>

          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '32px', boxShadow: '0 4px 32px rgba(26,15,4,0.08)', border: '1px solid #ece6dc' }}>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#5c4a38', marginBottom: '8px' }}>Email Address</label>
                <input type="email" placeholder="you@example.com" value={email} autoFocus
                  onChange={e => { setEmail(e.target.value); setError('') }}
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = GOLD}
                  onBlur={e => e.target.style.borderColor = '#e0d9cf'}
                />
              </div>

              <div style={{ marginBottom: '8px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#5c4a38', marginBottom: '8px' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <input type={showPw ? 'text' : 'password'} placeholder="Your password" value={pw}
                    onChange={e => { setPw(e.target.value); setError('') }}
                    style={{ ...inputStyle, paddingRight: '44px' }}
                    onFocus={e => e.target.style.borderColor = GOLD}
                    onBlur={e => e.target.style.borderColor = '#e0d9cf'}
                  />
                  <button type="button" onClick={() => setShowPw(v => !v)}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#a09080', cursor: 'pointer', padding: '4px' }}>
                    <Eye open={showPw} />
                  </button>
                </div>
                {pw.length > 0 && pw.length < 8 && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '4px' }}>⚠ Password too short — must be at least 8 characters</p>}
              </div>

              <div style={{ textAlign: 'right', marginBottom: '20px' }}>
                <Link to="/forgot-password" style={{ fontSize: '0.78rem', color: GOLD, textDecoration: 'none', fontWeight: 500 }}>Forgot password?</Link>
              </div>

              {error && (
                <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', padding: '10px 14px', marginBottom: '16px' }}>
                  <p style={{ color: '#dc2626', fontSize: '0.8rem' }}>{error}</p>
                </div>
              )}

              <button type="submit" disabled={loading || !email || !pw}
                style={{
                  width: '100%', padding: '14px', fontSize: '0.9rem', fontWeight: 700,
                  background: !email || !pw ? '#c8b898' : GOLD,
                  color: '#fff', border: 'none', borderRadius: '12px',
                  cursor: !email || !pw ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit', letterSpacing: '0.03em', transition: 'all 0.2s',
                  boxShadow: email && pw ? '0 4px 16px rgba(170,132,83,0.3)' : 'none',
                }}
                onMouseEnter={e => { if (email && pw && !loading) e.currentTarget.style.background = '#89764b' }}
                onMouseLeave={e => { if (email && pw && !loading) e.currentTarget.style.background = GOLD }}>
                {loading ? 'Signing in…' : 'Sign In →'}
              </button>
            </form>
          </div>

          <p style={{ textAlign: 'center', fontSize: '0.85rem', marginTop: '20px', color: '#9e8e7e' }}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color: GOLD, fontWeight: 600, textDecoration: 'none' }}>Create Account →</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
