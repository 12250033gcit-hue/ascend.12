import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { generateOTP, sendOTPEmail } from '../utils/emailOTP'

const Eye = ({ open }) => open
  ? <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
  : <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [step, setStep]       = useState('email')
  const [email, setEmail]     = useState('')
  const [otp, setOtp]         = useState(['','','','','',''])
  const [masked, setMasked]   = useState([false,false,false,false,false,false])
  const [pw, setPw]           = useState('')
  const [cf, setCf]           = useState('')
  const [showPw, setShowPw]   = useState(false)
  const [resend, setResend]   = useState(30)
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const currentOtp = useRef('')
  const inputs = useRef([])
  const timers = useRef([])
  const countRef = useRef(null)

  useEffect(() => {
    if (step === 'otp') {
      startCountdown()
      setTimeout(() => inputs.current[0]?.focus(), 50)
    }
    return () => { clearInterval(countRef.current); timers.current.forEach(clearTimeout) }
  }, [step])

  function startCountdown() {
    setResend(30)
    clearInterval(countRef.current)
    countRef.current = setInterval(() => setResend(n => { if (n <= 1) { clearInterval(countRef.current); return 0 } return n - 1 }), 1000)
  }

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  const handleSendOTP = async e => {
    e.preventDefault()
    if (!isEmailValid) { setError('Enter a valid email address'); return }
    setError(''); setLoading(true)
    try {
      const otp = generateOTP()
      await sendOTPEmail({ toEmail: email, otp, studentName: 'Student' })
      currentOtp.current = otp
      setStep('otp')
    } catch (err) {
      console.error(err)
      setError('Failed to send OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleOTPChange = (i, val) => {
    if (!/^\d?$/.test(val)) return
    const next = [...otp]; next[i] = val; setOtp(next)
    setError('')
    if (val) {
      clearTimeout(timers.current[i])
      timers.current[i] = setTimeout(() => setMasked(p => { const m=[...p]; m[i]=true; return m }), 300)
      if (i < 5) inputs.current[i+1]?.focus()
    } else {
      setMasked(p => { const m=[...p]; m[i]=false; return m })
    }
  }

  const handleVerifyOTP = async () => {
    const entered = otp.join('')
    if (entered.length < 6) { setError('Enter the 6-digit OTP'); return }
    if (entered !== currentOtp.current) { setError('Incorrect OTP. Please try again.'); return }
    setError(''); setLoading(true)
    await new Promise(r => setTimeout(r, 400))
    setLoading(false)
    setStep('newpw')
  }

  const handleResend = async () => {
    if (resend > 0 || resending) return
    setResending(true); setError('')
    try {
      const newOtp = generateOTP()
      await sendOTPEmail({ toEmail: email, otp: newOtp, studentName: 'Student' })
      currentOtp.current = newOtp
      setOtp(['','','','','',''])
      setMasked([false,false,false,false,false,false])
      inputs.current[0]?.focus()
      startCountdown()
    } catch (err) {
      setError('Failed to resend OTP. Please try again.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative" style={{ background: '#f7f4ef' }}>
      <div id="app-bg" /><div className="orb orb-1" /><div className="orb orb-2" />
      <div className="w-full max-w-sm relative z-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-2xl mb-4 flex items-center justify-center" style={{ background: 'rgba(26,23,20,0.06)', border: '1px solid #e8e3dc' }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>
          <h1 className="text-2xl font-black" style={{ color: '#1a1714' }}>Reset Password</h1>
          <p className="text-sm mt-1" style={{ color: '#5c5349' }}>
            {step === 'email' && 'Enter your registered email address'}
            {step === 'otp'   && 'Enter the OTP sent to your email'}
            {step === 'newpw' && 'Set a new password'}
          </p>
        </div>

        <div className="card">
          {/* Step 1 — Email */}
          {step === 'email' && (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: '#5c5349' }}>Registered Email Address</label>
                <input
                  type="email" placeholder="you@example.com" value={email} autoFocus
                  onChange={e => { setEmail(e.target.value); setError('') }}
                  className="input-field"
                  onFocus={e => e.target.style.borderColor = '#1a1714'}
                  onBlur={e => e.target.style.borderColor = '#d6cfc6'}
                />
                {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
              </div>
              <button type="submit" disabled={loading || !isEmailValid} className="btn-primary btn-full py-3.5">
                {loading ? 'Sending OTP…' : 'Send OTP →'}
              </button>
            </form>
          )}

          {/* Step 2 — OTP */}
          {step === 'otp' && (
            <div className="space-y-4">
              <p className="text-sm text-center" style={{ color: '#5c5349' }}>Sent to <strong>{email}</strong></p>
              <div className="flex justify-center gap-2">
                {otp.map((digit, i) => (
                  <div key={i} className="relative">
                    <input ref={el => inputs.current[i] = el} type="text" inputMode="numeric" maxLength={1}
                      value={digit} onChange={e => handleOTPChange(i, e.target.value)}
                      onKeyDown={e => { if (e.key === 'Backspace' && !otp[i] && i > 0) inputs.current[i-1]?.focus() }}
                      className="otp-input" style={{ color: masked[i] ? 'transparent' : undefined }} />
                    {masked[i] && digit && (
                      <div className="absolute inset-0 flex items-center justify-center text-2xl font-black pointer-events-none" style={{ color: '#1a1714' }}>•</div>
                    )}
                  </div>
                ))}
              </div>
              {error && <p className="text-red-500 text-sm text-center">{error}</p>}
              <button onClick={handleVerifyOTP} disabled={loading || otp.join('').length < 6} className="btn-primary btn-full py-3.5">
                {loading ? 'Verifying…' : 'Verify OTP →'}
              </button>
              <div className="text-center">
                {resend > 0
                  ? <p className="text-sm" style={{ color: '#9e9089' }}>Resend in {resend}s</p>
                  : <button onClick={handleResend} disabled={resending} className="text-sm font-medium" style={{ color: '#5c5349', background: 'none', border: 'none', cursor: resending ? 'default' : 'pointer', fontFamily: 'inherit', opacity: resending ? 0.6 : 1 }}>
                      {resending ? 'Sending…' : 'Resend OTP'}
                    </button>
                }
              </div>
              <p style={{ fontSize: '0.72rem', color: '#b0a89e', textAlign: 'center' }}>Can't find it? Check your spam folder.</p>
            </div>
          )}

          {/* Step 3 — New Password */}
          {step === 'newpw' && (
            <form onSubmit={async e => {
              e.preventDefault()
              if (pw.length < 8) { setError('Password must be at least 8 characters'); return }
              if (pw !== cf) { setError('Passwords do not match'); return }
              setError(''); setLoading(true)
              await new Promise(r => setTimeout(r, 700))
              const accounts = JSON.parse(localStorage.getItem('ascend_accounts') || '[]')
              const idx = accounts.findIndex(a => a.email === email)
              if (idx >= 0) { accounts[idx].password = pw; localStorage.setItem('ascend_accounts', JSON.stringify(accounts)) }
              setLoading(false)
              navigate('/login')
            }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: '#5c5349' }}>New Password</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} className="input-field pr-10" placeholder="Min. 8 characters"
                    value={pw} onChange={e => { setPw(e.target.value); setError('') }} autoFocus />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#9e9089' }} onClick={() => setShowPw(v => !v)}>
                    <Eye open={showPw} />
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: '#5c5349' }}>Confirm Password</label>
                <input type="password" className="input-field" placeholder="Re-enter password" value={cf} onChange={e => { setCf(e.target.value); setError('') }} />
              </div>
              {error && <p className="text-red-500 text-xs">{error}</p>}
              <button type="submit" disabled={loading || !pw || !cf} className="btn-primary btn-full py-3.5">
                {loading ? 'Saving…' : 'Reset Password →'}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-sm mt-5" style={{ color: '#9e9089' }}>
          <Link to="/login" className="font-medium" style={{ color: '#5c5349' }}>← Back to Sign In</Link>
        </p>
      </div>
    </div>
  )
}
