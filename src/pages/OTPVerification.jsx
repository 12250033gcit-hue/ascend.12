import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { generateOTP, sendOTPEmail } from '../utils/emailOTP'

export default function OTPVerification() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const { student, indexNumber, contact, method } = state || {}

  // currentOtp may be refreshed on resend — store in ref so it survives re-renders
  const currentOtp = useRef(state?.otp || '')

  const [digits, setDigits]   = useState(['','','','','',''])
  const [masked, setMasked]   = useState([false,false,false,false,false,false])
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const [resend, setResend]   = useState(30)
  const [resending, setResending] = useState(false)
  const inputs   = useRef([])
  const timers   = useRef([])
  const countRef = useRef(null)

  useEffect(() => {
    if (!student) { navigate('/signup'); return }
    inputs.current[0]?.focus()
    startCountdown()
    return () => { clearInterval(countRef.current); timers.current.forEach(clearTimeout) }
  }, [])

  function startCountdown() {
    setResend(30)
    clearInterval(countRef.current)
    countRef.current = setInterval(() => setResend(n => { if (n <= 1) { clearInterval(countRef.current); return 0 } return n - 1 }), 1000)
  }

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return
    const next = [...digits]; next[i] = val; setDigits(next)
    setError('')
    if (val) {
      clearTimeout(timers.current[i])
      timers.current[i] = setTimeout(() => setMasked(p => { const m=[...p]; m[i]=true; return m }), 300)
      if (i < 5) inputs.current[i+1]?.focus()
    } else {
      setMasked(p => { const m=[...p]; m[i]=false; return m })
    }
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputs.current[i-1]?.focus()
  }

  const handlePaste = e => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return
    e.preventDefault()
    const next = [...digits]
    for (let i = 0; i < 6; i++) next[i] = pasted[i] || ''
    setDigits(next)
    setMasked([false,false,false,false,false,false])
    inputs.current[Math.min(pasted.length, 5)]?.focus()
  }

  const handleVerify = async () => {
    const entered = digits.join('')
    if (entered.length < 6) { setError('Please enter the full 6-digit OTP'); return }
    if (entered !== currentOtp.current) { setError('Incorrect OTP. Please try again.'); return }
    setLoading(true)
    // Small delay for UX
    await new Promise(r => setTimeout(r, 400))
    navigate('/signup/credentials', { state: { student, indexNumber, contact, method } })
  }

  const handleResend = async () => {
    if (resend > 0 || resending) return
    setResending(true)
    setError('')
    try {
      const otp = generateOTP()
      await sendOTPEmail({ toEmail: contact, otp, studentName: student.name })
      currentOtp.current = otp
      setDigits(['','','','','',''])
      setMasked([false,false,false,false,false,false])
      inputs.current[0]?.focus()
      startCountdown()
    } catch (err) {
      console.error('Resend failed:', err)
      setError('Failed to resend OTP. Please try again.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative" style={{ background: '#f7f4ef' }}>
      <div id="app-bg" /><div className="orb orb-1" /><div className="orb orb-2" />

      <button onClick={() => navigate('/signup/confirm', { state: { student, indexNumber } })}
        style={{ position: 'absolute', top: '24px', left: '24px', display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: '1px solid #e0d9cf', borderRadius: '20px', padding: '6px 14px', cursor: 'pointer', color: '#7a6a5a', fontSize: '0.8rem', fontWeight: 500, fontFamily: 'inherit' }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
        Back
      </button>

      <div className="w-full max-w-sm relative z-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-2xl mb-4 flex items-center justify-center" style={{ background: 'rgba(26,23,20,0.06)', border: '1px solid #e8e3dc' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
          </div>
          <h1 className="text-2xl font-black" style={{ color: '#1a1714' }}>Check Your Email</h1>
          <p className="text-sm mt-1" style={{ color: '#5c5349' }}>
            We sent a 6-digit code to{' '}
            <span style={{ fontWeight: 700, color: '#1a1714' }}>{contact}</span>
          </p>
        </div>

        <div className="card">
          {/* OTP inputs */}
          <div className="flex justify-center gap-2 mb-5" onPaste={handlePaste}>
            {digits.map((digit, i) => (
              <div key={i} className="relative">
                <input
                  ref={el => inputs.current[i] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleChange(i, e.target.value)}
                  onKeyDown={e => handleKeyDown(i, e)}
                  className="otp-input"
                  style={{ color: masked[i] ? 'transparent' : undefined }}
                />
                {masked[i] && digit && (
                  <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold" style={{ color: '#1a1714' }}>•</div>
                )}
              </div>
            ))}
          </div>

          {error && (
            <p style={{ fontSize: '0.8rem', color: '#dc2626', textAlign: 'center', marginBottom: '10px', background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 8, padding: '8px 12px' }}>
              {error}
            </p>
          )}

          <button onClick={handleVerify} disabled={loading} className="btn-primary btn-full py-3 mt-2">
            {loading ? 'Verifying…' : 'Verify OTP'}
          </button>

          <div className="text-center mt-3">
            {resend > 0
              ? <p className="text-xs" style={{ color: '#9e9089' }}>Resend OTP in {resend}s</p>
              : (
                <button
                  onClick={handleResend}
                  disabled={resending}
                  className="text-xs font-semibold"
                  style={{ color: '#aa8453', background: 'none', border: 'none', cursor: resending ? 'default' : 'pointer', fontFamily: 'inherit', opacity: resending ? 0.6 : 1 }}>
                  {resending ? 'Sending…' : 'Resend OTP'}
                </button>
              )
            }
          </div>

          <p style={{ fontSize: '0.72rem', color: '#b0a89e', textAlign: 'center', marginTop: '12px', lineHeight: 1.5 }}>
            Can't find it? Check your spam folder.
          </p>
        </div>
      </div>
    </div>
  )
}
