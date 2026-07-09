import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { verifyStudentIdentity } from '../data/mockData'
import logo from '../logo.png'

const GOLD = '#aa8453'
const STEPS = ['Verify', 'Details', 'OTP', 'Credentials']

const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 60_000

const LeftPanel = () => (
  <div className="hidden lg:flex" style={{
    width: '44%', minHeight: '100vh', flexDirection: 'column', justifyContent: 'space-between',
    backgroundImage: 'linear-gradient(160deg, rgba(26,14,4,0.52) 0%, rgba(61,36,8,0.45) 55%, rgba(107,66,24,0.42) 100%), url(/assets/auth-bg.jpg.jpeg)',
    backgroundSize: 'cover', backgroundPosition: 'center',
    padding: '48px 44px', position: 'relative', overflow: 'hidden',
  }}>
    {/* Decorative blobs */}
    <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '320px', height: '320px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(170,132,83,0.18), transparent)', pointerEvents: 'none' }} />
    <div style={{ position: 'absolute', bottom: '-80px', left: '-40px', width: '280px', height: '280px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(170,132,83,0.12), transparent)', pointerEvents: 'none' }} />
    <div style={{ position: 'absolute', top: '45%', left: '60%', width: '180px', height: '180px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(170,132,83,0.08), transparent)', pointerEvents: 'none' }} />

    {/* Logo */}
    <div>
      <img src={logo} alt="ASCEND" style={{ height: '64px', width: 'auto', objectFit: 'contain', filter: 'brightness(0) invert(1)', opacity: 0.92 }} />
    </div>

    {/* Main content */}
    <div style={{ position: 'relative', zIndex: 1, background: 'rgba(10,5,0,0.25)', backdropFilter: 'blur(4px)', borderRadius: '16px', padding: '24px 20px' }}>
      <div style={{ display: 'inline-block', background: 'rgba(170,132,83,0.25)', border: '1px solid rgba(170,132,83,0.5)', borderRadius: '20px', padding: '4px 14px', marginBottom: '20px' }}>
        <span style={{ color: '#e8c97a', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Student Portal</span>
      </div>
      <h2 style={{ color: '#ffffff', fontSize: '2rem', fontWeight: 800, lineHeight: 1.25, marginBottom: '12px', fontFamily: 'Georgia, serif', textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}>
        Your Gateway to<br />Higher Education
      </h2>
      <p style={{ color: 'rgba(255,245,225,0.85)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '28px', textShadow: '0 1px 6px rgba(0,0,0,0.5)' }}>
        Bhutan's unified higher education platform — discover, apply, and succeed.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {[
          'BCSEA-verified academic records',
          'Apply to all RUB colleges in one place',
          'Never miss a scholarship or admission deadline',
          'Secure OTP-verified registration',
        ].map(text => (
          <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#e8c97a', flexShrink: 0 }} />
            <span style={{ color: 'rgba(255,245,225,0.92)', fontSize: '0.85rem', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>{text}</span>
          </div>
        ))}
      </div>
    </div>

    {/* Bottom */}
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <div style={{ height: '1px', flex: 1, background: 'rgba(170,132,83,0.4)' }} />
      <span style={{ color: 'rgba(255,245,225,0.85)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>Royal University of Bhutan</span>
      <div style={{ height: '1px', flex: 1, background: 'rgba(170,132,83,0.4)' }} />
    </div>
  </div>
)

export default function SignupIndex() {
  const navigate = useNavigate()
  const [indexNumber, setIndexNumber] = useState('')
  const [cid, setCid]     = useState('')
  const [dob, setDob]     = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [lockedUntil, setLockedUntil] = useState(null)
  const [lockRemaining, setLockRemaining] = useState(0)
  const tickRef = useRef(null)

  useEffect(() => {
    if (!lockedUntil) return
    tickRef.current = setInterval(() => {
      const remaining = Math.ceil((lockedUntil - Date.now()) / 1000)
      if (remaining <= 0) {
        setLockedUntil(null)
        setLockRemaining(0)
        setAttempts(0)
        setError('')
        clearInterval(tickRef.current)
      } else {
        setLockRemaining(remaining)
      }
    }, 500)
    return () => clearInterval(tickRef.current)
  }, [lockedUntil])

  const isLocked = !!lockedUntil && lockRemaining > 0
  const fieldsValid = indexNumber.length === 12 && cid.length === 11 && dob.length === 10

  const handleSubmit = async e => {
    e.preventDefault()
    if (isLocked) return
    if (!fieldsValid) { setError('Please fill in your Index Number, CID, and Date of Birth correctly.'); return }
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    const result = verifyStudentIdentity({ indexNumber, cid, dob })
    if (!result.success) {
      const nextAttempts = attempts + 1
      setAttempts(nextAttempts)
      if (nextAttempts >= MAX_ATTEMPTS) {
        setLockedUntil(Date.now() + LOCKOUT_MS)
        setLockRemaining(Math.ceil(LOCKOUT_MS / 1000))
        setError(`Too many failed attempts. Please wait before trying again.`)
      } else {
        setError(`${result.error} (${MAX_ATTEMPTS - nextAttempts} attempt${MAX_ATTEMPTS - nextAttempts === 1 ? '' : 's'} remaining)`)
      }
      setLoading(false)
      return
    }
    setAttempts(0)
    navigate('/signup/confirm', { state: { student: result.student, indexNumber: result.indexNumber } })
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#f5f0e8' }}>
      <LeftPanel />

      {/* Right panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', minHeight: '100vh', overflowY: 'auto', position: 'relative' }}>
        {/* Back to landing */}
        <button onClick={() => navigate('/')} style={{ position: 'absolute', top: '24px', left: '24px', display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: '1px solid #e0d9cf', borderRadius: '20px', padding: '6px 14px', cursor: 'pointer', color: '#7a6a5a', fontSize: '0.8rem', fontWeight: 500, fontFamily: 'inherit', transition: 'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#f0ece4'; e.currentTarget.style.color = '#1a0e04' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#7a6a5a' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
          Back
        </button>

        {/* Mobile logo */}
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
                    background: i === 0 ? GOLD : 'rgba(26,23,20,0.06)',
                    color: i === 0 ? '#fff' : '#bab3a8',
                    border: i === 0 ? `2px solid ${GOLD}` : '2px solid transparent',
                    boxShadow: i === 0 ? `0 0 0 3px rgba(170,132,83,0.15)` : 'none',
                  }}>{i + 1}</div>
                  <span className="hidden sm:block" style={{ fontSize: '0.75rem', fontWeight: i === 0 ? 600 : 400, color: i === 0 ? '#2a1f0e' : '#bab3a8' }}>{s}</span>
                </div>
                {i < 3 && <div style={{ width: '20px', height: '2px', background: 'rgba(26,23,20,0.08)', borderRadius: '1px', margin: '0 2px' }} />}
              </div>
            ))}
          </div>

          {/* Heading */}
          <div style={{ marginBottom: '28px' }}>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1a0e04', marginBottom: '6px', fontFamily: 'Georgia, serif' }}>Verify Your Identity</h1>
            <p style={{ fontSize: '0.87rem', color: '#7a6a5a', lineHeight: 1.5 }}>Enter your Index Number, CID, and Date of Birth exactly as they appear on your BHSEC records</p>
          </div>

          {/* Form card */}
          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '32px', boxShadow: '0 4px 32px rgba(26,15,4,0.08)', border: '1px solid #ece6dc' }}>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#5c4a38', marginBottom: '8px', letterSpacing: '0.02em' }}>BHSEC Index Number</label>
                <input
                  type="text" inputMode="numeric" autoFocus
                  placeholder="012240040066"
                  value={indexNumber}
                  disabled={isLocked}
                  onChange={e => { setIndexNumber(e.target.value.replace(/\D/g,'').slice(0,12)); setError('') }}
                  maxLength={12}
                  style={{
                    width: '100%', padding: '13px 16px', fontSize: '1rem', fontWeight: 600, letterSpacing: '0.1em',
                    background: '#faf8f5', border: `1.5px solid ${error ? '#ef4444' : '#e0d9cf'}`, borderRadius: '12px',
                    color: '#1a0e04', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', transition: 'border-color 0.2s',
                  }}
                  onFocus={e => e.target.style.borderColor = GOLD}
                  onBlur={e => e.target.style.borderColor = error ? '#ef4444' : '#e0d9cf'}
                />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#5c4a38', marginBottom: '8px', letterSpacing: '0.02em' }}>CID Number</label>
                <input
                  type="text" inputMode="numeric"
                  placeholder="10101000123"
                  value={cid}
                  disabled={isLocked}
                  onChange={e => { setCid(e.target.value.replace(/\D/g,'').slice(0,11)); setError('') }}
                  maxLength={11}
                  style={{
                    width: '100%', padding: '13px 16px', fontSize: '1rem', fontWeight: 600, letterSpacing: '0.1em',
                    background: '#faf8f5', border: `1.5px solid ${error ? '#ef4444' : '#e0d9cf'}`, borderRadius: '12px',
                    color: '#1a0e04', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', transition: 'border-color 0.2s',
                  }}
                  onFocus={e => e.target.style.borderColor = GOLD}
                  onBlur={e => e.target.style.borderColor = error ? '#ef4444' : '#e0d9cf'}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#5c4a38', marginBottom: '8px', letterSpacing: '0.02em' }}>Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  disabled={isLocked}
                  onChange={e => { setDob(e.target.value); setError('') }}
                  style={{
                    width: '100%', padding: '13px 16px', fontSize: '1rem', fontWeight: 600,
                    background: '#faf8f5', border: `1.5px solid ${error ? '#ef4444' : '#e0d9cf'}`, borderRadius: '12px',
                    color: '#1a0e04', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', transition: 'border-color 0.2s',
                  }}
                  onFocus={e => e.target.style.borderColor = GOLD}
                  onBlur={e => e.target.style.borderColor = error ? '#ef4444' : '#e0d9cf'}
                />
                {error && <p style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '8px' }}>{error}</p>}
                <p style={{ fontSize: '0.75rem', color: '#a09080', marginTop: '6px' }}>All three must match your BCSEA record exactly</p>
              </div>

              <button type="submit" disabled={loading || isLocked || !fieldsValid}
                style={{
                  width: '100%', padding: '14px', fontSize: '0.9rem', fontWeight: 700,
                  background: loading || isLocked || !fieldsValid ? '#c8b898' : GOLD,
                  color: '#fff', border: 'none', borderRadius: '12px', cursor: loading || isLocked || !fieldsValid ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit', letterSpacing: '0.03em', transition: 'all 0.2s',
                  boxShadow: fieldsValid && !isLocked ? '0 4px 16px rgba(170,132,83,0.3)' : 'none',
                }}
                onMouseEnter={e => { if (fieldsValid && !loading && !isLocked) e.currentTarget.style.background = '#89764b' }}
                onMouseLeave={e => { if (fieldsValid && !loading && !isLocked) e.currentTarget.style.background = GOLD }}>
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <svg style={{ animation: 'spin 1s linear infinite', width: '16px', height: '16px' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
                    Verifying with BCSEA Records…
                  </span>
                ) : isLocked ? `Locked — retry in ${lockRemaining}s` : 'Verify Identity →'}
              </button>
            </form>
          </div>

          <p style={{ textAlign: 'center', fontSize: '0.85rem', marginTop: '20px', color: '#9e8e7e' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: GOLD, fontWeight: 600, textDecoration: 'none' }}>Sign In →</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
