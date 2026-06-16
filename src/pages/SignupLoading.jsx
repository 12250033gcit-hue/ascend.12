import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import logo from '../logo.png'

const STEPS = [
  { label: 'Fetching your BCSEA results…', icon: '📋' },
  { label: 'Calculating your eligibility…', icon: '🎯' },
  { label: 'Setting up your profile…',      icon: '👤' },
  { label: 'Everything is ready!',           icon: '✅' },
]

export default function SignupLoading() {
  const navigate  = useNavigate()
  const { state } = useLocation()
  const studentName = state?.student?.name?.split(' ')[0] || 'Student'

  const [step, setStep]       = useState(0)   // 0-3 active step index
  const [done, setDone]       = useState([])  // indices of completed steps
  const [pct,  setPct]        = useState(0)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    // Smoothly tick pct from 0 → target for each step
    let stepIdx  = 0
    let interval = null

    function runStep(idx) {
      if (idx >= STEPS.length) return
      setStep(idx)
      const target = Math.round(((idx + 1) / STEPS.length) * 100)

      interval = setInterval(() => {
        setPct(prev => {
          const next = prev + 1
          if (next >= target) {
            clearInterval(interval)
            // mark this step done and move on
            setDone(d => [...d, idx])
            setTimeout(() => {
              if (idx + 1 < STEPS.length) {
                runStep(idx + 1)
              } else {
                setFinished(true)
                setTimeout(() => navigate('/home'), 900)
              }
            }, 350)
            return target
          }
          return next
        })
      }, 18)  // ~18ms per tick → each step takes ~450ms
    }

    const kickoff = setTimeout(() => runStep(0), 400)
    return () => { clearTimeout(kickoff); clearInterval(interval) }
  }, [])

  const circumference = 2 * Math.PI * 44  // r=44

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(160deg, #f7f3ec 0%, #efe8db 100%)',
      padding: '40px 24px', fontFamily: 'inherit',
    }}>

      {/* Logo */}
      <img src={logo} alt="ASCEND" style={{ height: 52, objectFit: 'contain', marginBottom: 40, opacity: 0.85 }} />

      {/* Card */}
      <div style={{
        width: '100%', maxWidth: 400,
        background: '#ffffff',
        borderRadius: 24,
        padding: '40px 36px',
        boxShadow: '0 8px 40px rgba(26,15,4,0.10)',
        border: '1px solid #ece6dc',
        textAlign: 'center',
      }}>

        {/* SVG ring */}
        <div style={{ position: 'relative', width: 112, height: 112, margin: '0 auto 28px' }}>
          <svg width="112" height="112" viewBox="0 0 112 112" style={{ transform: 'rotate(-90deg)' }}>
            {/* Track */}
            <circle cx="56" cy="56" r="44"
              fill="none" stroke="rgba(170,132,83,0.12)" strokeWidth="7" />
            {/* Progress */}
            <circle cx="56" cy="56" r="44"
              fill="none"
              stroke="#aa8453"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - pct / 100)}
              style={{ transition: 'stroke-dashoffset 0.05s linear' }}
            />
          </svg>
          {/* Centre text */}
          <div style={{
            position: 'absolute', inset: 0, display: 'flex',
            flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          }}>
            {finished ? (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#aa8453" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            ) : (
              <>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1a1714', lineHeight: 1 }}>{pct}%</span>
              </>
            )}
          </div>
        </div>

        {/* Heading */}
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1a1714', marginBottom: 6, fontFamily: 'Georgia, serif' }}>
          {finished ? `You're all set, ${studentName}!` : `Welcome, ${studentName}!`}
        </h2>
        <p style={{ fontSize: '0.85rem', color: '#9e9089', marginBottom: 28 }}>
          {finished ? 'Redirecting you to your dashboard…' : "We’re setting up your ASCEND account"}
        </p>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {STEPS.map((s, i) => {
            const isActive  = step === i && !done.includes(i)
            const isDone    = done.includes(i)
            const isPending = !isActive && !isDone

            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '11px 14px',
                borderRadius: 12,
                background: isDone
                  ? 'rgba(170,132,83,0.07)'
                  : isActive
                    ? 'rgba(170,132,83,0.04)'
                    : 'transparent',
                border: `1px solid ${isDone ? 'rgba(170,132,83,0.22)' : isActive ? 'rgba(170,132,83,0.15)' : 'transparent'}`,
                transition: 'all 0.3s ease',
                opacity: isPending ? 0.4 : 1,
              }}>
                {/* Icon / spinner */}
                <div style={{ width: 28, height: 28, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {isDone ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#aa8453" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 6L9 17l-5-5"/>
                    </svg>
                  ) : isActive ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#aa8453" strokeWidth="2.5" strokeLinecap="round">
                      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
                      <circle cx="12" cy="12" r="9" stroke="rgba(170,132,83,0.2)" strokeWidth="2.5"/>
                      <path d="M12 3 a9 9 0 0 1 9 9" stroke="#aa8453" strokeWidth="2.5" strokeLinecap="round"
                        style={{ transformOrigin: '12px 12px', animation: 'spin 0.8s linear infinite' }}/>
                    </svg>
                  ) : (
                    <span style={{ fontSize: '1rem' }}>{s.icon}</span>
                  )}
                </div>

                <span style={{
                  fontSize: '0.84rem',
                  fontWeight: isDone || isActive ? 600 : 400,
                  color: isDone ? '#5c4a38' : isActive ? '#1a1714' : '#9e9089',
                }}>
                  {s.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Footer note */}
      <p style={{ marginTop: 28, fontSize: '0.75rem', color: '#bab3a8' }}>
        ASCEND · Royal University of Bhutan
      </p>
    </div>
  )
}
