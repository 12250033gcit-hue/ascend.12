import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import logo from '../logo.png'

const GOLD = '#aa8453'
const STEPS = ['Verify', 'Details', 'OTP', 'Credentials']

const Eye = ({ open }) => open
  ? <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
  : <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>

const LeftPanel = ({ student }) => (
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
        <span style={{ color: '#e8c97a', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Final Step</span>
      </div>
      <h2 style={{ color: '#ffffff', fontSize: '2rem', fontWeight: 800, lineHeight: 1.25, marginBottom: '12px', fontFamily: 'Georgia, serif', textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}>
        Almost There,<br />{student?.name?.split(' ')[0] || 'Student'}!
      </h2>
      <p style={{ color: 'rgba(255,245,225,0.85)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '24px', textShadow: '0 1px 6px rgba(0,0,0,0.5)' }}>
        Set your login credentials to secure your ASCEND account.
      </p>
      <div style={{ borderTop: '1px solid rgba(170,132,83,0.3)', paddingTop: '16px' }}>
        <p style={{ color: '#e8c97a', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>Password Tips</p>
        {[
          'Use at least 8 characters',
          'Mix letters, numbers & symbols',
          'Avoid using your name or index number',
          'Keep it private — never share it',
        ].map(tip => (
          <div key={tip} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#e8c97a', flexShrink: 0 }} />
            <span style={{ color: 'rgba(255,245,225,0.92)', fontSize: '0.83rem', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>{tip}</span>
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

const ACCOUNTS_KEY = 'ascend_accounts'

export default function SetCredentials() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const { register } = useAuth()
  const { student, indexNumber, contact, method, phone } = state || {}
  // If OTP was via email, pre-fill and lock the email field
  const otpEmail   = method === 'email' ? contact : ''
  const [email, setEmail]   = useState(otpEmail)
  const [pw, setPw]         = useState('')
  const [cf, setCf]         = useState('')
  const [showPw, setShowPw] = useState(false)
  const [showCf, setShowCf] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  if (!student) { navigate('/signup'); return null }

  // Check if account already exists for this index number
  const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]')
  const accountExists = indexNumber && accounts.find(a => a.indexNumber === indexNumber)

  const handleSubmit = async e => {
    e.preventDefault()
    const errs = {}
    if (!email.includes('@') || !email.includes('.')) errs.email = 'Enter a valid email address'
    if (pw.length < 8) errs.pw = 'Password must be at least 8 characters'
    if (pw !== cf)     errs.cf = 'Passwords do not match'
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({}); setLoading(true)
    await new Promise(r => setTimeout(r, 600))
    try {
      register({ name: student.name, phone: method === 'phone' ? contact : (phone || ''), indexNumber, email, password: pw })
      navigate('/signup/loading', { state: { student } })
    } catch (err) {
      const msg = err.message
      if (msg.includes('email')) setErrors({ email: msg })
      else setErrors({ general: msg })
    }
    setLoading(false)
  }

  const canSubmit = email.includes('@') && pw.length >= 8 && pw === cf

  const inputStyle = (hasErr) => ({
    width: '100%', padding: '13px 16px', fontSize: '0.9rem',
    background: '#faf8f5', border: `1.5px solid ${hasErr ? '#ef4444' : '#e0d9cf'}`, borderRadius: '12px',
    color: '#1a0e04', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', transition: 'border-color 0.2s',
  })

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#f5f0e8' }}>
      <LeftPanel student={student} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', minHeight: '100vh', overflowY: 'auto', position: 'relative' }}>
        {/* Back to landing */}
        <button onClick={() => navigate('/signup/otp', { state: { student, indexNumber, contact, method } })} style={{ position: 'absolute', top: '24px', left: '24px', display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: '1px solid #e0d9cf', borderRadius: '20px', padding: '6px 14px', cursor: 'pointer', color: '#7a6a5a', fontSize: '0.8rem', fontWeight: 500, fontFamily: 'inherit', transition: 'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#f0ece4'; e.currentTarget.style.color = '#1a0e04' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#7a6a5a' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
          Back
        </button>

        <div className="lg:hidden mb-8">
          <img src={logo} alt="ASCEND" style={{ height: '56px', objectFit: 'contain' }} />
        </div>

        <div style={{ width: '100%', maxWidth: '400px' }}>
          {/* Step indicator */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginBottom: '32px' }}>
            {STEPS.map((s, i) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.72rem', fontWeight: 700,
                    background: i === 3 ? GOLD : i < 3 ? 'rgba(170,132,83,0.15)' : 'rgba(26,23,20,0.06)',
                    color: i === 3 ? '#fff' : i < 3 ? GOLD : '#bab3a8',
                    border: i === 3 ? `2px solid ${GOLD}` : i < 3 ? `2px solid rgba(170,132,83,0.4)` : '2px solid transparent',
                    boxShadow: i === 3 ? `0 0 0 3px rgba(170,132,83,0.15)` : 'none',
                  }}>
                    {i < 3 ? <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke={GOLD} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg> : i + 1}
                  </div>
                  <span className="hidden sm:block" style={{ fontSize: '0.75rem', fontWeight: i === 3 ? 600 : 400, color: i === 3 ? '#2a1f0e' : i < 3 ? '#a09080' : '#bab3a8' }}>{s}</span>
                </div>
                {i < 3 && <div style={{ width: '20px', height: '2px', background: i < 3 ? 'rgba(170,132,83,0.3)' : 'rgba(26,23,20,0.08)', borderRadius: '1px', margin: '0 2px' }} />}
              </div>
            ))}
          </div>

          <div style={{ marginBottom: '28px' }}>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1a0e04', marginBottom: '6px', fontFamily: 'Georgia, serif' }}>Set Your Credentials</h1>
            <p style={{ fontSize: '0.87rem', color: '#7a6a5a' }}>You'll use these to sign in to ASCEND</p>
          </div>

          {accountExists && (
            <div style={{ background: 'rgba(245,158,11,0.07)', border: '1.5px solid rgba(245,158,11,0.35)', borderRadius: '16px', padding: '24px', marginBottom: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '2.2rem', marginBottom: '10px' }}>⚠️</div>
              <p style={{ fontSize: '1rem', fontWeight: 700, color: '#92400e', marginBottom: '6px' }}>Account Already Exists</p>
              <p style={{ fontSize: '0.85rem', color: '#b45309', lineHeight: 1.6, marginBottom: '20px' }}>
                An account is already registered for index number <strong>{indexNumber}</strong>.<br/>Please sign in with your existing credentials.
              </p>
              <button
                onClick={() => navigate('/login')}
                style={{ padding: '12px 28px', background: GOLD, color: '#fff', border: 'none', borderRadius: '10px', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 14px rgba(170,132,83,0.3)' }}
                onMouseEnter={e => e.currentTarget.style.background = '#89764b'}
                onMouseLeave={e => e.currentTarget.style.background = GOLD}>
                Go to Sign In →
              </button>
            </div>
          )}

          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '32px', boxShadow: '0 4px 32px rgba(26,15,4,0.08)', border: '1px solid #ece6dc', display: accountExists ? 'none' : 'block' }}>
            {errors.general && (
              <div style={{ background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px' }}>
                <p style={{ color: '#dc2626', fontSize: '0.82rem' }}>{errors.general}</p>
                <button type="button" onClick={() => navigate('/login')} style={{ marginTop: '6px', fontSize: '0.8rem', fontWeight: 600, color: '#b91c1c', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>Go to Sign In →</button>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#5c4a38', marginBottom: '8px' }}>Email Address</label>
                {otpEmail ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: 'rgba(14,165,233,0.06)', border: '1.5px solid rgba(14,165,233,0.25)', borderRadius: 12 }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0284c7" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 01.22 1.18 2 2 0 012.22 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.09a16 16 0 006 6l.56-.56a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></svg>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#0369a1', flex: 1 }}>{otpEmail}</span>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#0284c7', background: 'rgba(14,165,233,0.12)', padding: '2px 8px', borderRadius: 20 }}>Verified</span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: '#0369a1', marginTop: '5px' }}>This email was verified via OTP and will be your login credential.</p>
                  </>
                ) : (
                  <>
                    <input type="email" placeholder="you@example.com" value={email} autoFocus
                      onChange={e => { setEmail(e.target.value); setErrors(p => ({...p, email: ''})) }}
                      style={inputStyle(errors.email)}
                      onFocus={e => e.target.style.borderColor = GOLD}
                      onBlur={e => e.target.style.borderColor = errors.email ? '#ef4444' : '#e0d9cf'}
                    />
                    {errors.email && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '4px' }}>{errors.email}</p>}
                  </>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#5c4a38', marginBottom: '8px' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <input type={showPw ? 'text' : 'password'} placeholder="Min. 8 characters" value={pw}
                    onChange={e => { setPw(e.target.value); setErrors(p => ({...p, pw: ''})) }}
                    style={{ ...inputStyle(errors.pw), paddingRight: '44px' }}
                    onFocus={e => e.target.style.borderColor = GOLD}
                    onBlur={e => e.target.style.borderColor = errors.pw ? '#ef4444' : '#e0d9cf'}
                  />
                  <button type="button" onClick={() => setShowPw(v => !v)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#a09080', cursor: 'pointer', padding: '4px' }}><Eye open={showPw} /></button>
                </div>
                {pw.length > 0 && pw.length < 8 && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '4px' }}>⚠ Password too short — must be at least 8 characters</p>}
                {pw.length >= 8 && <p style={{ color: '#16a34a', fontSize: '0.75rem', marginTop: '4px' }}>✓ Good length</p>}
                {errors.pw && pw.length < 8 && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '4px' }}>{errors.pw}</p>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#5c4a38', marginBottom: '8px' }}>Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <input type={showCf ? 'text' : 'password'} placeholder="Re-enter password" value={cf}
                    onChange={e => { setCf(e.target.value); setErrors(p => ({...p, cf: ''})) }}
                    style={{ ...inputStyle(errors.cf), paddingRight: '44px' }}
                    onFocus={e => e.target.style.borderColor = GOLD}
                    onBlur={e => e.target.style.borderColor = errors.cf ? '#ef4444' : '#e0d9cf'}
                  />
                  <button type="button" onClick={() => setShowCf(v => !v)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#a09080', cursor: 'pointer', padding: '4px' }}><Eye open={showCf} /></button>
                </div>
                {cf.length > 0 && pw !== cf && <p style={{ color: '#d97706', fontSize: '0.75rem', marginTop: '4px' }}>Passwords don't match yet</p>}
                {cf.length > 0 && pw === cf  && <p style={{ color: '#16a34a', fontSize: '0.75rem', marginTop: '4px' }}>✓ Passwords match</p>}
                {errors.cf && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '4px' }}>{errors.cf}</p>}
              </div>

              <button type="submit" disabled={loading || !canSubmit}
                style={{
                  width: '100%', padding: '14px', fontSize: '0.9rem', fontWeight: 700, marginTop: '4px',
                  background: !canSubmit ? '#c8b898' : GOLD,
                  color: '#fff', border: 'none', borderRadius: '12px',
                  cursor: !canSubmit ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit', letterSpacing: '0.03em', transition: 'all 0.2s',
                  boxShadow: canSubmit ? '0 4px 16px rgba(170,132,83,0.3)' : 'none',
                }}
                onMouseEnter={e => { if (canSubmit && !loading) e.currentTarget.style.background = '#89764b' }}
                onMouseLeave={e => { if (canSubmit && !loading) e.currentTarget.style.background = GOLD }}>
                {loading ? 'Creating Account…' : 'Create My Account →'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
