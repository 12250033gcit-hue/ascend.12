import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import heroBg from '../hero-bg.jpg'
import logo from '../logo.png'

/* ─── Pemako-inspired palette ─── */
const P = {
  cream:      '#f8f5f0',
  creamCard:  '#fcfcfa',
  gold:       '#aa8453',
  goldDark:   '#89764b',
  goldLight:  '#c19d60',
  brown:      '#2d2926',
  text:       '#222222',
  textSec:    '#666666',
  textMuted:  '#adadad',
  border:     '#e8e3dc',
  borderGold: 'rgba(170,132,83,0.3)',
}

/* ─── Fade-in on scroll via IntersectionObserver ─── */
function useFadeIn() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.style.opacity = '1'; el.style.transform = 'translateY(0)'; obs.disconnect() } },
      { threshold: 0.15 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return ref
}

/* ─── Section wrapper with fade ─── */
function FadeSection({ children, style = {} }) {
  const ref = useFadeIn()
  return (
    <div ref={ref} style={{ opacity: 0, transform: 'translateY(32px)', transition: 'opacity 0.8s ease, transform 0.8s ease', ...style }}>
      {children}
    </div>
  )
}

/* ─── Gold ornament divider ─── */
function GoldDivider() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', margin: '0 auto' }}>
      <div style={{ height: '1px', width: '60px', background: `linear-gradient(to right, transparent, ${P.gold})` }} />
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M7 0L8.5 5.5L14 7L8.5 8.5L7 14L5.5 8.5L0 7L5.5 5.5Z" fill={P.gold} />
      </svg>
      <div style={{ height: '1px', width: '60px', background: `linear-gradient(to left, transparent, ${P.gold})` }} />
    </div>
  )
}

/* ─── ASCEND wordmark (no GSAP, pure SVG) ─── */
function AscendMark({ size = 'lg' }) {
  const big = size === 'lg'
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{
        fontFamily: "'Georgia', 'Times New Roman', serif",
        fontSize: big ? 'clamp(3rem, 8vw, 6rem)' : '2rem',
        fontWeight: 400,
        letterSpacing: big ? '0.35em' : '0.2em',
        color: P.brown,
        lineHeight: 1,
        userSelect: 'none',
      }}>
        ASCEND
      </div>
      {big && (
        <div style={{ marginTop: '8px' }}>
          <svg viewBox="0 0 400 12" style={{ width: '100%', maxWidth: '480px' }} fill="none">
            <defs>
              <linearGradient id="gLine" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%"   stopColor={P.gold} stopOpacity="0" />
                <stop offset="30%"  stopColor={P.gold} stopOpacity="1" />
                <stop offset="70%"  stopColor={P.gold} stopOpacity="1" />
                <stop offset="100%" stopColor={P.gold} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M 10 10 C 80 4, 200 1, 390 8" stroke="url(#gLine)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      )}
      {big && (
        <p style={{ marginTop: '10px', fontSize: '0.75rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: P.textSec, fontFamily: "'Georgia', serif" }}>
          Bhutan's College Discovery Platform
        </p>
      )}
    </div>
  )
}

/* ─── Auth logo (exported for auth pages) ─── */
export function AuthLogo() {
  return (
    <div style={{ textAlign: 'center', marginBottom: '8px' }}>
      <div style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontSize: '2rem', fontWeight: 400, letterSpacing: '0.3em', color: P.brown }}>ASCEND</div>
      <div style={{ height: '1px', background: `linear-gradient(to right, transparent, ${P.gold}, transparent)`, marginTop: '4px' }} />
    </div>
  )
}

/* ─── Main LandingPage ─── */
export default function LandingPage() {
  const navigate = useNavigate()

  // Hero letter animation on mount
  const [heroVisible, setHeroVisible] = useState(false)
  useEffect(() => { const t = setTimeout(() => setHeroVisible(true), 100); return () => clearTimeout(t) }, [])

  return (
    <div style={{ background: P.cream, minHeight: '100vh', fontFamily: "'Georgia', 'Times New Roman', serif", color: P.text }}>

      {/* ── NAV ── */}
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, background: 'rgba(248,245,240,0.92)', backdropFilter: 'blur(12px)', borderBottom: `1px solid ${P.border}` }}>
        <div style={{ padding: '0 24px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <img src={logo} alt="ASCEND" style={{ height: '72px', width: 'auto', objectFit: 'contain' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button onClick={() => navigate('/login')}
              style={{ background: 'none', border: `1px solid ${P.gold}`, color: P.gold, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', letterSpacing: '0.08em', padding: '8px 20px', fontFamily: 'inherit', borderRadius: '2px', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = P.gold; e.currentTarget.style.color = '#fff' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = P.gold }}>
              Sign In
            </button>
            <button onClick={() => navigate('/signup')}
              style={{ background: P.gold, color: '#fff', border: 'none', borderRadius: '2px', padding: '10px 24px', fontSize: '0.82rem', cursor: 'pointer', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'inherit', transition: 'background 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.background = P.goldDark}
              onMouseLeave={e => e.currentTarget.style.background = P.gold}>
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{
        minHeight: '100vh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '80px 24px 40px', textAlign: 'center',
        position: 'relative',
        backgroundImage: `url(${heroBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
      }}>
        {/* overlay — darkens image enough for text to breathe */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(10,6,3,0.55) 0%, rgba(10,6,3,0.50) 50%, rgba(10,6,3,0.70) 100%)', zIndex: 0 }} />
        <div style={{ position: 'relative', zIndex: 1, opacity: heroVisible ? 1 : 0, transform: heroVisible ? 'translateY(0)' : 'translateY(24px)', transition: 'opacity 1s ease, transform 1s ease', maxWidth: '760px', width: '100%' }}>
          {/* Slogan */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
            <div style={{ height: '1px', width: '32px', background: 'rgba(255,255,255,0.6)' }} />
            <span style={{ fontSize: '0.75rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#ffffff', fontFamily: "'Georgia', serif", textShadow: '0 1px 8px rgba(0,0,0,0.8), 0 0 20px rgba(0,0,0,0.5)' }}>Where Futures Take Flight</span>
            <div style={{ height: '1px', width: '32px', background: 'rgba(255,255,255,0.6)' }} />
          </div>

          {/* ASCEND wordmark — white on photo */}
          <div style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontSize: 'clamp(3rem, 8vw, 6rem)', fontWeight: 400, letterSpacing: '0.35em', color: '#ffffff', lineHeight: 1, userSelect: 'none' }}>
            ASCEND
          </div>
          <div style={{ marginTop: '8px' }}>
            <svg viewBox="0 0 400 12" style={{ width: '100%', maxWidth: '480px' }} fill="none">
              <defs>
                <linearGradient id="gLine2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%"   stopColor={P.gold} stopOpacity="0" />
                  <stop offset="30%"  stopColor={P.gold} stopOpacity="1" />
                  <stop offset="70%"  stopColor={P.gold} stopOpacity="1" />
                  <stop offset="100%" stopColor={P.gold} stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M 10 10 C 80 4, 200 1, 390 8" stroke="url(#gLine2)" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <p style={{ marginTop: '10px', fontSize: '0.75rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: '#ffffff', fontFamily: "'Georgia', serif", textShadow: '0 1px 8px rgba(0,0,0,0.9)' }}>
            Bhutan's College Discovery Platform
          </p>

          <p style={{ marginTop: '28px', fontSize: 'clamp(1rem, 2vw, 1.2rem)', color: '#ffffff', lineHeight: 1.8, maxWidth: '540px', margin: '28px auto 0', fontStyle: 'italic', textShadow: '0 1px 10px rgba(0,0,0,0.9), 0 2px 20px rgba(0,0,0,0.6)' }}>
            Discover the right college. Apply with confidence.<br/>Stay ahead of every deadline — all in one place.
          </p>

          <div style={{ marginTop: '40px', display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => navigate('/signup')}
              style={{ background: P.gold, color: '#fff', border: 'none', borderRadius: '2px', padding: '16px 40px', fontSize: '0.85rem', cursor: 'pointer', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'inherit', transition: 'background 0.2s', boxShadow: '0 4px 20px rgba(170,132,83,0.5)' }}
              onMouseEnter={e => e.currentTarget.style.background = P.goldDark}
              onMouseLeave={e => e.currentTarget.style.background = P.gold}>
              Begin Your Journey
            </button>
            <button onClick={() => navigate('/login')}
              style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.5)', borderRadius: '2px', padding: '16px 40px', fontSize: '0.85rem', cursor: 'pointer', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'inherit', transition: 'all 0.2s', backdropFilter: 'blur(4px)' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.18)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)' }}>
              Sign In
            </button>
          </div>

        </div>

        {/* Scroll hint */}
        <div style={{ position: 'relative', zIndex: 1, marginTop: '48px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.5)' }}>
          <span style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase' }}>Scroll</span>
          <div style={{ width: '1px', height: '40px', background: `linear-gradient(to bottom, ${P.gold}, transparent)` }} />
        </div>
      </section>

      {/* ── STATS STRIP ── */}
      <div style={{ background: P.brown, borderBottom: `1px solid rgba(170,132,83,0.3)` }}>
        <div style={{ maxWidth: '760px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {[{ value: '8', label: 'RUB Colleges' }, { value: '28', label: 'Programmes' }, { value: '5', label: 'Scholarships' }].map((s, i) => (
            <div key={s.label} style={{ padding: '32px 16px', borderRight: i < 2 ? '1px solid rgba(170,132,83,0.25)' : 'none', textAlign: 'center' }}>
              <div style={{ fontSize: '2.2rem', fontWeight: 400, color: P.gold, letterSpacing: '0.05em', fontFamily: "'Georgia', serif" }}>{s.value}</div>
              <div style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', marginTop: '6px' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── IN COLLABORATION WITH ── */}
      <section style={{ padding: '80px 24px', background: P.creamCard, borderTop: `1px solid ${P.border}`, borderBottom: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: '960px', margin: '0 auto' }}>
          <FadeSection>
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
              <GoldDivider />
              <h2 style={{ marginTop: '20px', fontSize: '0.72rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: P.textSec }}>In Collaboration With</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1px', background: P.border }}>
              {[
                { logo: '/logos/bcsea.png', name: 'BCSEA', full: 'Bhutan Council for School Examinations & Assessment', role: 'Exam Results & Student Records' },
                { logo: '/logos/moe.png',   name: 'Ministry of Education', full: 'Ministry of Education, Royal Government of Bhutan', role: 'Policy & Scholarship Oversight' },
                { logo: '/logos/rub.png',   name: 'Royal University of Bhutan', full: 'Royal University of Bhutan', role: 'College Admissions & Programmes' },
              ].map(org => (
                <div key={org.name} style={{ background: P.creamCard, padding: '40px 28px', textAlign: 'center', transition: 'background 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = P.cream}
                  onMouseLeave={e => e.currentTarget.style.background = P.creamCard}>
                  <div style={{ width: '80px', height: '80px', borderRadius: '8px', background: '#fff', border: `1px solid ${P.border}`, margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px' }}>
                    <img src={org.logo} alt={org.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={e => { e.target.style.display='none' }} />
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 400, color: P.brown, marginBottom: '6px', letterSpacing: '0.05em' }}>{org.name}</div>
                  <div style={{ fontSize: '0.72rem', color: P.textSec, lineHeight: 1.6, marginBottom: '12px' }}>{org.full}</div>
                  <div style={{ display: 'inline-block', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: P.gold, borderBottom: `1px solid ${P.borderGold}`, paddingBottom: '2px' }}>{org.role}</div>
                </div>
              ))}
            </div>
          </FadeSection>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: '100px 24px' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto' }}>
          <FadeSection>
            <div style={{ textAlign: 'center', marginBottom: '60px' }}>
              <GoldDivider />
              <h2 style={{ marginTop: '20px', fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', fontWeight: 400, color: P.brown, letterSpacing: '0.05em' }}>Three Steps to Your Future</h2>
              <p style={{ marginTop: '10px', color: P.textSec, fontSize: '0.9rem', fontStyle: 'italic' }}>Simple. Transparent. Built for Bhutanese students.</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1px', background: P.border }}>
              {[
                {
                  num: 'I',
                  icon: (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={P.gold} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="4" width="18" height="16" rx="2"/>
                      <circle cx="9" cy="10" r="2"/>
                      <path d="M15 8h2M15 12h2M7 16h10"/>
                    </svg>
                  ),
                  title: 'Enter Your Index Number',
                  desc: 'We fetch your BHSEC results directly from the BCSEA database — no manual entry needed.'
                },
                {
                  num: 'II',
                  icon: (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={P.gold} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="7"/>
                      <path d="M16.5 16.5L21 21"/>
                      <path d="M8.5 11l2 2 3.5-3.5"/>
                    </svg>
                  ),
                  title: 'See Eligible Courses',
                  desc: 'Instantly see every RUB programme you qualify for, with subject-level breakdown.'
                },
                {
                  num: 'III',
                  icon: (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={P.gold} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
                      <rect x="9" y="3" width="6" height="4" rx="1"/>
                      <path d="M9 12h6M9 16h4"/>
                      <circle cx="18" cy="18" r="3" fill={P.gold} stroke="none"/>
                      <path d="M17 18l.8.8 1.7-1.6" stroke="#fff" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ),
                  title: 'Apply with Ease',
                  desc: 'Submit your application and follow its status in real-time as the college reviews it.'
                },
              ].map(item => (
                <div key={item.num} style={{ background: P.creamCard, padding: '48px 32px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.7rem', letterSpacing: '0.3em', color: P.gold, marginBottom: '20px' }}>{item.num}</div>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>{item.icon}</div>
                  <div style={{ fontSize: '1rem', color: P.brown, marginBottom: '10px', letterSpacing: '0.03em' }}>{item.title}</div>
                  <div style={{ fontSize: '0.82rem', color: P.textSec, lineHeight: 1.8 }}>{item.desc}</div>
                </div>
              ))}
            </div>
          </FadeSection>
        </div>
      </section>

      {/* ── PARTNER COLLEGES ── */}
      <section style={{ padding: '80px 24px', background: P.creamCard, borderTop: `1px solid ${P.border}`, borderBottom: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: '960px', margin: '0 auto' }}>
          <FadeSection>
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
              <GoldDivider />
              <h2 style={{ marginTop: '20px', fontSize: 'clamp(1.4rem, 3vw, 2rem)', fontWeight: 400, color: P.brown, letterSpacing: '0.05em' }}>Royal University of Bhutan</h2>
              <p style={{ marginTop: '8px', fontSize: '0.82rem', color: P.textSec, fontStyle: 'italic' }}>Explore programmes across Bhutan's premier colleges</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1px', background: P.border }}>
              {[
                { name: 'Sherubtse College', loc: 'Kanglung, Trashigang',       programmes: 5, logo: '/assets/sherubtse.png' },
                { name: 'GCBS',              loc: 'Gedu, Chukha',               programmes: 2, logo: '/assets/gcbs.png' },
                { name: 'GCIT',              loc: 'Kabesa, Thimphu',           programmes: 4, logo: '/assets/gcit.png' },
                { name: 'CST',               loc: 'Phuentsholing',              programmes: 5, logo: '/assets/cst.png' },
                { name: 'JNEC',              loc: 'Dewathang, Samdrup Jongkhar',programmes: 4, logo: '/assets/jnec.png' },
                { name: 'CNR',               loc: 'Lobesa, Punakha',            programmes: 2, logo: '/assets/cnr.png' },
                { name: 'PCE',               loc: 'Paro',                       programmes: 3, logo: '/assets/pce.png' },
                { name: 'SCE',               loc: 'Samtse',                     programmes: 3, logo: '/assets/sce.png' },
              ].map(c => (
                <div key={c.name} onClick={() => navigate('/signup')} style={{ background: P.creamCard, padding: '36px 24px', textAlign: 'center', cursor: 'pointer', transition: 'background 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = P.cream}
                  onMouseLeave={e => e.currentTarget.style.background = P.creamCard}>
                  <div style={{ width: '72px', height: '72px', margin: '0 auto 16px', borderRadius: '8px', background: '#fff', border: `1px solid ${P.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px' }}>
                    <img src={c.logo} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </div>
                  <div style={{ fontSize: '0.9rem', color: P.brown, marginBottom: '4px' }}>{c.name}</div>
                  <div style={{ fontSize: '0.72rem', color: P.textSec, marginBottom: '12px' }}>{c.loc}</div>
                  <div style={{ display: 'inline-block', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: P.gold, borderBottom: `1px solid ${P.borderGold}`, paddingBottom: '2px' }}>{c.programmes} Programmes</div>
                </div>
              ))}
            </div>
          </FadeSection>
        </div>
      </section>

      {/* ── SCHOLARSHIPS ── */}
      <section style={{ padding: '100px 24px' }}>
        <div style={{ maxWidth: '820px', margin: '0 auto', textAlign: 'center' }}>
          <FadeSection>
            <GoldDivider />
            <h2 style={{ marginTop: '24px', fontSize: 'clamp(1.6rem, 3.5vw, 2.4rem)', fontWeight: 400, color: P.brown, letterSpacing: '0.05em' }}>Scholarships Available</h2>
            <p style={{ marginTop: '10px', color: P.textSec, fontStyle: 'italic', fontSize: '0.9rem' }}>From Kings Scholarship to Australian Awards, MEXT Japan and more</p>

            <div style={{ marginTop: '44px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
              {[
                { name: 'Kings Scholarship',   logo: '/assets/druk-gyalpo.png' },
                { name: 'UG Scholarship',       logo: '/assets/rgob.png' },
                { name: 'Indian Embassy',       logo: '/assets/iccr.png' },
                { name: 'Australian Awards',    logo: '/assets/australia.png' },
                { name: 'MEXT Japan',           logo: '/assets/mext.png' },
              ].map(s => (
                <div key={s.name} style={{
                  display: 'flex', alignItems: 'center', gap: '16px',
                  padding: '18px 24px 18px 18px',
                  border: `1.5px solid ${P.borderGold}`,
                  background: P.creamCard,
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = P.gold; e.currentTarget.style.boxShadow = `0 4px 20px rgba(170,132,83,0.15)` }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = P.borderGold; e.currentTarget.style.boxShadow = 'none' }}>
                  <div style={{ width: '52px', height: '52px', borderRadius: '8px', background: '#fff', border: `1px solid ${P.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6px', flexShrink: 0 }}>
                    <img src={s.logo} alt={s.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </div>
                  <span style={{ fontSize: '1rem', color: P.brown, letterSpacing: '0.03em', fontWeight: 400 }}>{s.name}</span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '44px' }}>
              <button onClick={() => navigate('/signup')}
                style={{ background: 'none', color: P.gold, border: `1.5px solid ${P.gold}`, borderRadius: '2px', padding: '14px 40px', fontSize: '0.82rem', cursor: 'pointer', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'inherit', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.background = P.gold; e.currentTarget.style.color = '#fff' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = P.gold }}>
                Check Your Eligibility
              </button>
            </div>
          </FadeSection>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section style={{ padding: '100px 24px', background: P.brown, textAlign: 'center' }}>
        <FadeSection>
          <GoldDivider />
          <h2 style={{ marginTop: '28px', fontSize: 'clamp(1.8rem, 5vw, 3rem)', fontWeight: 400, color: '#f8f5f0', letterSpacing: '0.08em' }}>Ready to Ascend?</h2>
          <p style={{ marginTop: '12px', color: 'rgba(248,245,240,0.6)', fontSize: '0.9rem', fontStyle: 'italic' }}>
            Join Bhutan's BHSEC students taking control of their higher education journey.
          </p>
          <div style={{ marginTop: '40px', display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => navigate('/signup')}
              style={{ background: P.gold, color: '#fff', border: 'none', borderRadius: '2px', padding: '16px 48px', fontSize: '0.85rem', cursor: 'pointer', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'inherit', transition: 'background 0.2s', boxShadow: '0 4px 24px rgba(170,132,83,0.4)' }}
              onMouseEnter={e => e.currentTarget.style.background = P.goldDark}
              onMouseLeave={e => e.currentTarget.style.background = P.gold}>
              Create Free Account
            </button>
          </div>
        </FadeSection>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: P.brown, borderTop: `1px solid rgba(248,245,240,0.1)`, padding: '48px 24px 32px' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto' }}>
          {/* Partner logos */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '32px', marginBottom: '32px', flexWrap: 'wrap' }}>
            {['/logos/bcsea.png', '/logos/moe.png', '/logos/rub.png'].map(src => (
              <div key={src} style={{ width: '44px', height: '44px', background: 'white', borderRadius: '6px', padding: '4px', opacity: 0.5, transition: 'opacity 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                onMouseLeave={e => e.currentTarget.style.opacity = '0.5'}>
                <img src={src} style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt="" />
              </div>
            ))}
          </div>

          {/* Admin links */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginBottom: '28px', flexWrap: 'wrap' }}>
            <a href="/admin-login" style={{ fontSize: '0.72rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(248,245,240,0.4)', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.color = P.gold}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(248,245,240,0.4)'}>
              College Admin Portal
            </a>
            <span style={{ color: 'rgba(248,245,240,0.15)' }}>|</span>
            <a href="/superadmin-login" style={{ fontSize: '0.72rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(248,245,240,0.4)', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.color = P.gold}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(248,245,240,0.4)'}>
              Super Admin Portal
            </a>
          </div>

          <div style={{ textAlign: 'center', fontSize: '0.7rem', color: 'rgba(248,245,240,0.25)', letterSpacing: '0.1em' }}>
            © 2026 ASCEND · In collaboration with BCSEA · Ministry of Education · Royal University of Bhutan
          </div>
        </div>
      </footer>

    </div>
  )
}
