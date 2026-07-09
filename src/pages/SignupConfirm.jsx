import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import logo from '../logo.png'
import { generateOTP, sendOTPEmail } from '../utils/emailOTP'

const GOLD = '#aa8453'
const STEPS = ['Verify', 'Details', 'OTP', 'Credentials']

export default function SignupConfirm() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const { student, indexNumber } = state || {}
  const [email, setEmail]   = useState('')
  const [loading, setLoading] = useState(false)
  const [sendError, setSendError] = useState('')

  if (!student) { navigate('/signup'); return null }

  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  const handleSendOTP = async e => {
    e.preventDefault()
    if (!isValid) return
    setSendError('')
    setLoading(true)
    try {
      const otp = generateOTP()
      await sendOTPEmail({ toEmail: email, otp, studentName: student.name })
      navigate('/signup/otp', { state: { student, indexNumber, contact: email, method: 'email', otp } })
    } catch (err) {
      console.error('Failed to send OTP:', err)
      setSendError('Failed to send OTP. Please check your email and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#f5f0e8' }}>
      {/* Left panel */}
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
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(22,163,74,0.2)', border: '1px solid rgba(22,163,74,0.4)', borderRadius: '20px', padding: '6px 16px', marginBottom: '20px' }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <span style={{ color: '#4ade80', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Student Found</span>
          </div>
          <h2 style={{ color: '#ffffff', fontSize: '2rem', fontWeight: 800, lineHeight: 1.25, marginBottom: '8px', fontFamily: 'Georgia, serif', textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}>
            Hello,<br />{student.name.split(' ')[0]}!
          </h2>
          <p style={{ color: 'rgba(255,245,225,0.85)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '20px', textShadow: '0 1px 6px rgba(0,0,0,0.5)' }}>
            We found your BCSEA records. Verify your email to continue.
          </p>

          {/* Student info card on left */}
          <div style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(170,132,83,0.35)', borderRadius: '16px', padding: '20px 22px' }}>
            <p style={{ color: '#ffffff', fontWeight: 700, fontSize: '1rem', marginBottom: '4px', textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>{student.name}</p>
            <p style={{ color: 'rgba(255,245,225,0.75)', fontSize: '0.82rem', marginBottom: '2px' }}>{student.stream} Stream</p>
            <p style={{ color: 'rgba(255,245,225,0.55)', fontSize: '0.78rem', marginBottom: '12px' }}>{student.school || student.college}</p>
            <div style={{ height: '1px', background: 'rgba(170,132,83,0.3)', marginBottom: '12px' }} />
            <p style={{ color: 'rgba(255,245,225,0.55)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>INDEX: {indexNumber}</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ height: '1px', flex: 1, background: 'rgba(170,132,83,0.4)' }} />
          <span style={{ color: 'rgba(255,245,225,0.85)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>Royal University of Bhutan</span>
          <div style={{ height: '1px', flex: 1, background: 'rgba(170,132,83,0.4)' }} />
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', minHeight: '100vh', overflowY: 'auto', position: 'relative' }}>
        {/* Back to landing */}
        <button onClick={() => navigate('/signup')} style={{ position: 'absolute', top: '24px', left: '24px', display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: '1px solid #e0d9cf', borderRadius: '20px', padding: '6px 14px', cursor: 'pointer', color: '#7a6a5a', fontSize: '0.8rem', fontWeight: 500, fontFamily: 'inherit', transition: 'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#f0ece4'; e.currentTarget.style.color = '#1a0e04' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#7a6a5a' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
          Back
        </button>

        <div className="lg:hidden mb-8">
          <img src={logo} alt="ASCEND" style={{ height: '56px', objectFit: 'contain' }} />
        </div>

        <div style={{ width: '100%', maxWidth: '420px' }}>
          {/* Step indicator */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginBottom: '28px' }}>
            {STEPS.map((s, i) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.72rem', fontWeight: 700,
                    background: i === 1 ? GOLD : i < 1 ? 'rgba(170,132,83,0.15)' : 'rgba(26,23,20,0.06)',
                    color: i === 1 ? '#fff' : i < 1 ? GOLD : '#bab3a8',
                    border: i === 1 ? `2px solid ${GOLD}` : i < 1 ? `2px solid rgba(170,132,83,0.4)` : '2px solid transparent',
                    boxShadow: i === 1 ? `0 0 0 3px rgba(170,132,83,0.15)` : 'none',
                  }}>
                    {i < 1 ? <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke={GOLD} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg> : i + 1}
                  </div>
                  <span className="hidden sm:block" style={{ fontSize: '0.75rem', fontWeight: i === 1 ? 600 : 400, color: i === 1 ? '#2a1f0e' : '#bab3a8' }}>{s}</span>
                </div>
                {i < 3 && <div style={{ width: '20px', height: '2px', background: i < 1 ? 'rgba(170,132,83,0.3)' : 'rgba(26,23,20,0.08)', borderRadius: '1px', margin: '0 2px' }} />}
              </div>
            ))}
          </div>

          {/* Success badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(22,163,74,0.08)', border: '1px solid rgba(22,163,74,0.2)', borderRadius: '12px', padding: '10px 16px', marginBottom: '20px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(22,163,74,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7l3.5 3.5L12 3" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <div>
              <p style={{ color: '#15803d', fontSize: '0.82rem', fontWeight: 700 }}>Student Found!</p>
              <p style={{ color: '#16a34a', fontSize: '0.75rem', opacity: 0.8 }}>{student.name} · {student.stream} Stream</p>
            </div>
          </div>

          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '28px', boxShadow: '0 4px 32px rgba(26,15,4,0.08)', border: '1px solid #ece6dc' }}>
            {/* Basic Details */}
            <div style={{ marginBottom: '24px' }}>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#a09080', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>Student Details</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0' }}>
                {[
                  { label: 'Full Name',    value: student.name,                        full: true },
                  { label: 'CID No.',      value: student.CID || '—' },
                  { label: 'Index No.',    value: indexNumber || '—' },
                  { label: 'Gender',       value: student.gender || '—' },
                  { label: 'Date of Birth',value: student.dob || '—' },
                  { label: 'Stream',       value: student.stream || '—' },
                  { label: 'Class',        value: `${student.class || 'XII'} — Section ${student.section || '—'}` },
                  { label: 'School',       value: student.school || '—',               full: true },
                  { label: 'Dzongkhag',    value: student.dzongkhag || '—' },
                  { label: 'Gewog',        value: student.gewog || '—' },
                ].map(item => (
                  <div key={item.label}
                    style={{ gridColumn: item.full ? '1 / -1' : 'auto', padding: '8px 0', borderBottom: '1px solid rgba(26,23,20,0.05)' }}>
                    <p style={{ fontSize: '0.68rem', color: '#b0a89e', fontWeight: 500, marginBottom: 2 }}>{item.label}</p>
                    <p style={{ fontSize: '0.83rem', fontWeight: 600, color: '#1a0e04' }}>{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Email info alert */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', background: 'rgba(14,165,233,0.07)', border: '1px solid rgba(14,165,233,0.25)', borderRadius: 12, padding: '11px 14px', marginBottom: 16 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0284c7" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <p style={{ fontSize: '0.78rem', color: '#0369a1', lineHeight: 1.5 }}>
                This email will also be your <strong>login credential</strong>. Make sure it's one you have access to right now.
              </p>
            </div>

            {/* OTP form — email only */}
            <form onSubmit={handleSendOTP}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#5c4a38', marginBottom: '8px' }}>Email Address</label>
              <input type="email" placeholder="you@example.com" value={email} autoFocus
                onChange={e => setEmail(e.target.value)}
                style={{ width: '100%', padding: '13px 16px', fontSize: '0.95rem', background: '#fff', border: '1.5px solid #e0d9cf', borderRadius: '12px', color: '#1a0e04', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', marginBottom: '6px' }}
                onFocus={e => e.target.style.borderColor = GOLD}
                onBlur={e => e.target.style.borderColor = '#e0d9cf'}
              />
              <p style={{ fontSize: '0.75rem', color: '#a09080', marginBottom: sendError ? '8px' : '20px' }}>A 6-digit OTP will be sent to this email</p>

              {sendError && (
                <p style={{ fontSize: '0.78rem', color: '#dc2626', marginBottom: '14px', background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 8, padding: '8px 12px' }}>
                  {sendError}
                </p>
              )}

              <button type="submit" disabled={loading || !isValid}
                style={{
                  width: '100%', padding: '14px', fontSize: '0.9rem', fontWeight: 700,
                  background: !isValid ? '#c8b898' : GOLD,
                  color: '#fff', border: 'none', borderRadius: '12px',
                  cursor: !isValid ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit', letterSpacing: '0.03em', transition: 'all 0.2s',
                  boxShadow: isValid ? '0 4px 16px rgba(170,132,83,0.3)' : 'none',
                }}
                onMouseEnter={e => { if (isValid && !loading) e.currentTarget.style.background = '#89764b' }}
                onMouseLeave={e => { if (isValid && !loading) e.currentTarget.style.background = isValid ? GOLD : '#c8b898' }}>
                {loading ? 'Sending OTP…' : 'Send OTP →'}
              </button>
            </form>
          </div>

          <button onClick={() => navigate('/signup')} style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: '16px auto 0', background: 'none', border: 'none', color: '#a09080', fontSize: '0.83rem', cursor: 'pointer', fontFamily: 'inherit' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
            Try a different index number
          </button>
        </div>
      </div>
    </div>
  )
}
