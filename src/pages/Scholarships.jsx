import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth, useApplications } from '../hooks/useAuth'
import { getDaysUntil, students, scholarships, ugProgrammes, iccrProgrammes, australiaProgrammes, kingsProgrammes, mextProgrammes } from '../data/mockData'
import { useStore } from '../data/useStore'

// ── Scholarship detail content ─────────────────────────────
const SCHOL_INFO = {
  rgob: {
    overview: "The Undergraduate Scholarship Programme is administered by the Scholarship and Student Support Division (SSSD) under the Department of Adult and Higher Education (DAHE), Ministry of Education. It is Bhutan's main government scholarship programme for Class XII graduates, covering 7 distinct programmes — from fully funded ex-country placements to in-country and India-based opportunities. All programmes require a minimum aggregate of 78%, minimum 55% in English, age below 22, and no Class XII repeat.",
    country: 'Multiple destinations',
    type: 'Government Scholarship (DAHE)',
    seats: '7 programmes — varies per slot',
    website: 'www.dahe.gov.bt',
  },
  iccr: {
    overview: 'The Indian Council for Cultural Relations (ICCR) scholarship is offered by the Government of India to Bhutanese students under the bilateral friendship programme. It enables students to pursue undergraduate studies at top Indian universities across a wide range of disciplines. The scholarship covers full tuition, accommodation, and living allowances.',
    country: 'India',
    type: 'Bilateral Scholarship',
    seats: 'Allocated annually',
    website: 'www.iccr.gov.in',
  },
  australia: {
    overview: 'Australian Awards are prestigious international scholarships funded by the Australian Government through the Department of Foreign Affairs and Trade (DFAT). They offer Bhutanese students the opportunity to undertake full-time undergraduate or postgraduate study at Australian universities. The programme aims to develop the skills and knowledge of individuals to drive change in their home country.',
    country: 'Australia',
    type: 'International Scholarship',
    seats: 'Competitive',
    website: 'www.australianawards.gov.au',
  },
  'druk-gyalpo': {
    overview: "The King's Scholarship provides financial assistance to deserving students from low-income families who have been admitted to Royal University of Bhutan colleges. It is designed to ensure that financial hardship does not prevent talented students from accessing higher education. Recipients receive an annual grant to help cover education and living costs throughout their studies.",
    country: 'Bhutan',
    type: 'Need-based Grant',
    seats: 'Based on applications',
    website: 'www.rgof.org.bt',
  },
  mext: {
    overview: 'The MEXT (Monbukagakusho) scholarship is awarded by the Japanese Ministry of Education, Culture, Sports, Science and Technology. It is one of the most competitive and comprehensive scholarships available to Bhutanese students, covering full expenses for study at Japanese universities. Students also receive language training before the commencement of their academic programme.',
    country: 'Japan',
    type: 'Government Scholarship',
    seats: 'Limited (competitive)',
    website: 'www.mext.go.jp',
  },
  'ex-country': {
    overview: "The Ex-Country Scholarship is administered by the Scholarship and Student Support Division (SSSD) under DAHE, Ministry of Education. It is Bhutan's flagship government scholarship, awarded annually to fresh BHSEC graduates of exceptional merit to pursue undergraduate studies in the USA, UK, Canada, Australia, and other third countries. Fields prioritised are those that address critical national human resource shortages — including Medicine, Engineering, Education, and Humanities. Selection is merit-based on BHSEC results combined with course-specific criteria approved annually.",
    country: 'USA / UK / Canada / Australia & others',
    type: 'Fully Funded Government Scholarship',
    seats: 'Limited (merit-based)',
    website: 'www.dahe.gov.bt',
  },
  qecs: {
    overview: "The Queen's Endowment for Cultural Studies (QECS) is a fully funded scholarship offered by the Royal Government of Bhutan to support students pursuing traditional and cultural disciplines in India — including Fine Arts, Ayurvedic/Herbal Medicine, Pali, Music, and Sanskrit. With 15 slots annually, it is moderately competitive and serves Bhutan's commitment to preserving and promoting its rich cultural heritage.",
    country: 'India',
    type: 'Fully Funded Government Scholarship',
    seats: '15 annually',
    website: 'www.dahe.gov.bt',
  },
  apems: {
    overview: "The Assistance to Privately Enrolled Medical Students (APEMS) programme provides a partial financial grant of up to Nu. 3,00,000 per student per year for Bhutanese students who have independently secured enrolment in private Indian medical colleges to pursue MBBS. With 15 slots annually, it is designed to ease the significant financial burden on families investing in private medical education abroad.",
    country: 'India (private medical colleges)',
    type: 'Partial Financial Grant',
    seats: '15 annually',
    website: 'www.dahe.gov.bt',
  },
  rtc: {
    overview: "The Scholarship to Royal Thimphu College (RTC) is a fully funded in-country scholarship offered by the Royal Government of Bhutan for deserving fresh BHSEC graduates who wish to pursue higher education within Bhutan. With 30 slots annually, it covers various undergraduate programmes at RTC, Thimphu — making quality higher education accessible without the need to study abroad.",
    country: 'Bhutan (Royal Thimphu College, Thimphu)',
    type: 'Fully Funded In-Country Scholarship',
    seats: '30 annually',
    website: 'www.rtc.bt',
  },
  ambedkar: {
    overview: "The B.R. Ambedkar UG Engineering Scholarship is offered by the Government of India under Project Tied Assistance, providing 25 slots annually for Bhutanese students to pursue engineering at 131 reputed Indian universities and institutes. Nominees are selected by DAHE based on BHSEC merit ranking, with priority given to Science stream graduates.",
    country: 'India (131 reputed universities and institutes)',
    type: 'Fully Funded Government Scholarship (GoI)',
    seats: '25 annually',
    website: 'www.dahe.gov.bt',
  },
  vajpayee: {
    overview: "The Atal Bihari Vajpayee General Scholarship is offered by the Government of India under Project Tied Assistance, providing Bhutanese students access to India's leading universities across a broad range of disciplines at UG, PG, and PhD levels. With only 5 slots annually, it is one of the most competitive scholarships available.",
    country: 'India (131 reputed universities and institutes)',
    type: 'Fully Funded Government Scholarship (GoI)',
    seats: '5 annually (very competitive)',
    website: 'www.dahe.gov.bt',
  },
  adhoc: {
    overview: "Ad-hoc and Bilateral Scholarships are announced periodically through Bhutan's international diplomatic and institutional partnerships with foreign governments and universities worldwide. Fields, slots, destinations, and eligibility criteria vary with each offer.",
    country: 'Worldwide (varies by offer)',
    type: 'Varies (Fully or Partially Funded)',
    seats: 'Varies annually',
    website: 'www.dahe.gov.bt',
  },
}

// Gradient backgrounds for header banners
const BANNER_GRADIENTS = {
  rgob:               ['#1A56DB', '#1e40af'],
  iccr:               ['#FF6B00', '#c05200'],
  australia:          ['#00843D', '#005c2b'],
  'druk-gyalpo':      ['#D4A017', '#a07800'],
  mext:               ['#BC002D', '#8b001f'],
  // UG sub-programmes
  'ex-country':       ['#1A56DB', '#1e40af'],
  qecs:               ['#7C3AED', '#5b21b6'],
  apems:              ['#0891b2', '#0e7490'],
  rtc:                ['#DC2626', '#991b1b'],
  ambedkar:           ['#FF6B00', '#c05200'],
  vajpayee:           ['#1e40af', '#1e3a8a'],
  adhoc:              ['#aa8453', '#7a6030'],
  // ICCR sub-programmes
  'iccr-general':     ['#FF6B00', '#c05200'],
  'iccr-cultural':    ['#7C3AED', '#5b21b6'],
  'iccr-medical':     ['#DC2626', '#991b1b'],
  'iccr-technical':   ['#0891b2', '#0e7490'],
  // Australia sub-programmes
  'aus-long-term':    ['#00843D', '#005c2b'],
  'aus-health':       ['#0891b2', '#0e7490'],
  'aus-engineering':  ['#059669', '#047857'],
  'aus-governance':   ['#1A56DB', '#1e40af'],
  // Kings sub-programmes
  'kings-merit':      ['#D4A017', '#a07800'],
  'kings-need':       ['#10b981', '#047857'],
  'kings-rural':      ['#7C3AED', '#5b21b6'],
  'kings-stem':       ['#0891b2', '#0e7490'],
  // MEXT sub-programmes
  'mext-undergrad':   ['#BC002D', '#8b001f'],
  'mext-teacher':     ['#1A56DB', '#1e40af'],
  'mext-tech':        ['#0891b2', '#0e7490'],
  'mext-research':    ['#7C3AED', '#5b21b6'],
  'mext-japanese':    ['#D4A017', '#a07800'],
}

// Map scholarship id → its sub-programmes array
const PROGRAMME_MAP = {
  rgob:          ugProgrammes,
  iccr:          iccrProgrammes,
  australia:     australiaProgrammes,
  'druk-gyalpo': kingsProgrammes,
  mext:          mextProgrammes,
}

// Meta for the sub-view header per scholarship
const PROGRAMME_META = {
  rgob: {
    subtitle: 'DAHE / Ministry of Education',
    title: 'UG Scholarship Programme',
    noticeTitle: 'General Eligibility — All Programmes',
    noticeText: 'Bhutanese citizen · Fresh Class XII graduate · Age < 22 · Min. 55% in English · No Class XII repeat · ≤ 2-year gap between Class X and XII · Selection based on BHSEC merit ranking',
    backLabel: 'Back to UG Scholarship',
  },
  iccr: {
    subtitle: 'Indian Council for Cultural Relations',
    title: 'ICCR Scholarship Streams',
    noticeTitle: 'General Eligibility — All Streams',
    noticeText: 'Bhutanese citizen · Age < 25 · Aggregate ≥ 60% · Valid passport · Medical fitness certificate · Selection based on academic merit and interview at Indian Embassy',
    backLabel: 'Back to Indian Embassy Scholarship',
  },
  australia: {
    subtitle: 'Australian Government (DFAT)',
    title: 'Australia Awards Streams',
    noticeTitle: 'General Eligibility — All Streams',
    noticeText: 'Bhutanese citizen · Aggregate ≥ 75% · English proficiency required (IELTS/TOEFL) · Not currently enrolled in Australia · Application includes personal statement and two references',
    backLabel: 'Back to Australian Awards',
  },
  'druk-gyalpo': {
    subtitle: "King's Scholarship Fund (DGRF)",
    title: "King's Scholarship Grants",
    noticeTitle: 'General Eligibility — All Grants',
    noticeText: 'Must hold a valid RUB admission letter · Bhutanese citizen · Income and family background documentation required · Final selection by DGRF committee',
    backLabel: "Back to King's Scholarship",
  },
  mext: {
    subtitle: 'Japanese Ministry of Education',
    title: 'MEXT Scholarship Programmes',
    noticeTitle: 'General Eligibility — All Programmes',
    noticeText: 'Bhutanese citizen · Aggregate ≥ 55% (varies by programme) · Age 17–35 · Medical fitness · Selection includes written test and interview at the Japanese Embassy, Thimphu',
    backLabel: 'Back to MEXT Japan Scholarship',
  },
}

function deadlineInfo(s) {
  const days = getDaysUntil(s.deadline)
  const isClosed = s.status === 'closed'
  const isSoon = s.status === 'opening-soon'
  if (isClosed) return { label: 'Closed', dot: '#9e9089' }
  if (isSoon)   return { label: 'Opening soon', dot: '#f59e0b' }
  if (days === 0) return { label: 'Closes today', dot: '#ef4444' }
  if (days <= 7)  return { label: `${days}d left`, dot: '#ef4444' }
  if (days <= 14) return { label: `${days}d left`, dot: '#f59e0b' }
  if (days <= 30) return { label: `${days}d left`, dot: '#10b981' }
  return { label: `${Math.round(days / 30)}mo left`, dot: '#10b981' }
}

// ── Scholarship card ──────────────────────────────────────
function checkScholEligibility(s, student) {
  if (!student) return null
  const reasons = []
  if (s.minAggregate && student.aggregate < s.minAggregate)
    reasons.push(`Min. ${s.minAggregate}% aggregate (yours: ${student.aggregate}%)`)
  if (s.maxAge && student.age && student.age > s.maxAge)
    reasons.push(`Max age ${s.maxAge} (yours: ${student.age})`)
  if (s.streams?.length && !s.streams.includes(student.stream))
    reasons.push(`Stream: ${s.streams.join('/')} required`)
  return { eligible: reasons.length === 0, reasons }
}

function ScholarshipCard({ s, student, applied, onSelect, onApply }) {
  const [hovered, setHovered] = useState(false)
  const dl = deadlineInfo(s)
  const isClosed = s.status === 'closed'
  const [g1, g2] = BANNER_GRADIENTS[s.id] || ['#aa8453', '#7a6030']
  const elig = checkScholEligibility(s, student)

  return (
    <div
      onClick={() => onSelect(s.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 20, overflow: 'hidden', cursor: 'pointer', background: '#fff',
        boxShadow: hovered ? '0 12px 40px rgba(26,15,4,0.15)' : '0 2px 12px rgba(26,15,4,0.07)',
        transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        transition: 'transform 0.2s, box-shadow 0.2s',
        border: '1px solid rgba(26,15,4,0.07)',
        opacity: isClosed ? 0.75 : 1,
      }}
    >
      {/* Banner */}
      <div style={{ position: 'relative', height: 180, overflow: 'hidden', background: `linear-gradient(135deg, ${g1}, ${g2})` }}>
        {s.bgImg && (
          <img src={s.bgImg} alt={s.name}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease', transform: hovered ? 'scale(1.04)' : 'scale(1)' }}
            onError={e => e.target.style.display = 'none'}
          />
        )}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, background: 'linear-gradient(to top, rgba(0,0,0,0.55), transparent)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: 14, left: 14, width: 48, height: 48, borderRadius: 10, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          {s.logoImg
            ? <img src={s.logoImg} alt={s.name} style={{ width: 38, height: 38, objectFit: 'contain' }} onError={e => e.target.style.display = 'none'} />
            : <span style={{ fontSize: 22 }}>{s.logo || ''}</span>}
        </div>
        <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 20, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: dl.dot, display: 'inline-block' }} />
          <span style={{ color: '#fff', fontSize: '0.68rem', fontWeight: 700 }}>{dl.label}</span>
        </div>
        {applied && (
          <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(5,150,105,0.85)', backdropFilter: 'blur(4px)', borderRadius: 20, padding: '2px 10px' }}>
            <span style={{ color: '#fff', fontSize: '0.68rem', fontWeight: 700 }}>Applied</span>
          </div>
        )}
        {!applied && elig && (
          <div style={{ position: 'absolute', top: 12, left: 12, background: elig.eligible ? 'rgba(5,150,105,0.85)' : 'rgba(220,38,38,0.8)', backdropFilter: 'blur(4px)', borderRadius: 20, padding: '2px 10px' }}>
            <span style={{ color: '#fff', fontSize: '0.68rem', fontWeight: 700 }}>
              {elig.eligible ? 'Eligible' : 'Not eligible'}
            </span>
          </div>
        )}
      </div>
      <div style={{ padding: '16px 18px 18px' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#1a0e04', marginBottom: 2, lineHeight: 1.25 }}>{s.name}</h3>
        <p style={{ fontSize: '0.75rem', color: '#7a6858', marginBottom: 10, fontWeight: 500 }}>{s.provider}</p>
        <p style={{ fontSize: '0.8rem', color: '#5c4a38', lineHeight: 1.6, marginBottom: 14, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{s.description}</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fff', background: '#aa8453', borderRadius: 20, padding: '4px 12px' }}>{s.amount}</span>
          {s.hasProgrammes ? (
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#7a6858', background: 'rgba(26,23,20,0.05)', border: '1px solid #d6cfc6', borderRadius: 20, padding: '3px 10px' }}>
              {PROGRAMME_MAP[s.id]?.length || 0} Programmes
            </span>
          ) : (
            <span style={{ fontSize: '0.72rem', color: '#7a6858', fontWeight: 500 }}>{SCHOL_INFO[s.id]?.country || '—'}</span>
          )}
        </div>
        {isClosed ? (
          <div style={{ textAlign: 'center', padding: '9px', background: 'rgba(158,144,137,0.06)', borderRadius: 11, border: '1px solid rgba(158,144,137,0.2)' }}>
            <span style={{ color: '#9e9089', fontSize: '0.78rem', fontWeight: 600 }}>Applications Closed</span>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={e => { e.stopPropagation(); onSelect(s.id) }}
              style={{ flex: 1, padding: '9px', borderRadius: '11px', fontSize: '0.78rem', fontWeight: 600, background: 'transparent', color: '#1a0e04', border: '1px solid #d6cfc6', cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(26,23,20,0.05)'; e.currentTarget.style.borderColor = '#5c5349' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = '#d6cfc6' }}
            >
              View Details
            </button>
            <button
              onClick={e => { e.stopPropagation(); onApply(s.id) }}
              style={{ flex: 1, padding: '9px', borderRadius: '11px', fontSize: '0.78rem', fontWeight: 700, background: applied ? 'rgba(5,150,105,0.09)' : '#1a1714', color: applied ? '#059669' : '#f7f4ef', border: applied ? '1px solid rgba(5,150,105,0.25)' : 'none', cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit', boxShadow: applied ? 'none' : '0 1px 4px rgba(26,23,20,0.18)' }}
              onMouseEnter={e => { if (!applied) { e.currentTarget.style.background = '#2e2a26'; e.currentTarget.style.transform = 'translateY(-1px)' } }}
              onMouseLeave={e => { if (!applied) { e.currentTarget.style.background = '#1a1714'; e.currentTarget.style.transform = 'translateY(0)' } }}
            >
              {applied ? '✓ Applied' : 'Apply →'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function ProgrammeCard({ p, student, onSelect, onApply }) {
  const [hovered, setHovered] = useState(false)
  const accent = p.color || '#aa8453'

  return (
    <div
      onClick={() => onSelect(p.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ background: '#fff', border: '1px solid #ece6dc', borderRadius: '18px', overflow: 'hidden', cursor: 'pointer', boxShadow: hovered ? '0 8px 28px rgba(26,15,4,0.11)' : '0 1px 6px rgba(26,15,4,0.05)', transform: hovered ? 'translateY(-2px)' : 'translateY(0)', transition: 'all 0.2s', display: 'flex', flexDirection: 'column' }}
    >
      {/* Header strip */}
      <div style={{ height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: `linear-gradient(135deg, ${accent}18, ${accent}38)`, borderBottom: '1px solid #f0ede8' }}>
        <div style={{ width: 64, height: 64, borderRadius: 12, background: '#fff', boxShadow: `0 4px 14px ${accent}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>
          {p.logo}
        </div>
        {p.slots && (
          <div style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(26,23,20,0.55)', borderRadius: 20, padding: '3px 10px' }}>
            <span style={{ color: '#fff', fontSize: '0.65rem', fontWeight: 700 }}>{p.slots} slots</span>
          </div>
        )}
      </div>

      <div style={{ padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <p style={{ fontSize: '0.7rem', fontWeight: 600, color: '#a09080', marginBottom: 4 }}>{p.provider}</p>
        <h3 style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1a0e04', lineHeight: 1.35, marginBottom: 8, flex: 1 }}>{p.name}</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <span style={{ fontSize: '0.73rem', fontWeight: 700, color: accent }}>{p.amount}</span>
          {p.competitiveness && (
            <span style={{ marginLeft: 'auto', fontSize: '0.68rem', color: '#a09080' }}>{p.competitiveness}</span>
          )}
        </div>
        {p.description && (
          <p style={{ fontSize: '0.75rem', color: '#7a6a5a', lineHeight: 1.55, marginBottom: 12 }}>
            {p.description.length > 90 ? p.description.slice(0, 90) + '…' : p.description}
          </p>
        )}
        <button
          onClick={e => { e.stopPropagation(); onSelect(p.id) }}
          style={{ width: '100%', padding: '8px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 600, background: 'rgba(26,23,20,0.05)', color: '#1a0e04', border: '1px solid #e8e3dc', cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#1a1714'; e.currentTarget.style.color = '#f7f4ef' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(26,23,20,0.05)'; e.currentTarget.style.color = '#1a0e04' }}
        >
          View Details →
        </button>
      </div>
    </div>
  )
}

const backBtnStyle = { position: 'fixed', top: 110, left: 24, zIndex: 100, display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,252,248,0.95)', backdropFilter: 'blur(10px)', border: '1px solid #e0d9cf', borderRadius: 20, padding: '8px 16px', cursor: 'pointer', color: '#5c4a38', fontSize: '0.82rem', fontWeight: 600, fontFamily: 'inherit', boxShadow: '0 2px 16px rgba(26,15,4,0.12)', transition: 'all 0.15s' }

export default function Scholarships() {
  const { user } = useAuth()
  const { hasApplied, getApplication } = useApplications(user?.indexNumber)
  const navigate = useNavigate()
  const location = useLocation()
  const [selected, setSelected] = useState(location.state?.openId || null)
  const [selectedProgramme, setSelectedProgramme] = useState(null)
  const [eligibleOnly, setEligibleOnly] = useState(false)
  const student = students.find(s => s.indexNumber === user?.indexNumber)
  const currentSchol = scholarships.find(x => x.id === selected)

  if (selected && currentSchol?.hasProgrammes && !selectedProgramme) {
    const meta = PROGRAMME_META[selected] || {}
    const progs = PROGRAMME_MAP[selected] || []
    const [g1, g2] = BANNER_GRADIENTS[selected] || ['#aa8453', '#7a6030']
    const noticeColor = currentSchol.color || '#aa8453'
    return (
      <div className="page-container" style={{ paddingTop: 52 }}>
        <button onClick={() => setSelected(null)} style={backBtnStyle} onMouseEnter={e => e.currentTarget.style.background='#f0ece4'} onMouseLeave={e => e.currentTarget.style.background='rgba(255,252,248,0.95)'}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
          Back to Scholarships
        </button>
        <div style={{ borderRadius: 20, overflow: 'hidden', position: 'relative', height: 220, marginBottom: 24, background: `linear-gradient(135deg, ${g1}, ${g2})` }}>
          {currentSchol.bgImg && <img src={currentSchol.bgImg} alt={currentSchol.name} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.display='none'} />}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0.15) 100%)' }} />
          <div style={{ position: 'absolute', bottom: 20, left: 24 }}>
            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>{meta.subtitle}</p>
            <h2 style={{ color: '#fff', fontWeight: 800, fontSize: '1.4rem', fontFamily: 'Georgia, serif', lineHeight: 1.2 }}>{meta.title}</h2>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.82rem', marginTop: 4 }}>{progs.length} programmes — select one to view details and apply</p>
          </div>
          <div style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(6px)', borderRadius: 12, padding: '8px 14px', textAlign: 'center' }}>
            <p style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 900, lineHeight: 1 }}>{progs.length}</p>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.65rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Programmes</p>
          </div>
        </div>
        <div style={{ background: `${noticeColor}0d`, border: `1px solid ${noticeColor}30`, borderRadius: 14, padding: '14px 18px', marginBottom: 20, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 700, color: noticeColor, marginBottom: 3 }}>{meta.noticeTitle}</p>
            <p style={{ fontSize: '0.76rem', color: '#3a2e24', lineHeight: 1.6 }}>{meta.noticeText}</p>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {progs.map(p => <ProgrammeCard key={p.id} p={p} student={student} onSelect={id => setSelectedProgramme(id)} onApply={id => navigate(`/apply/${id}/step1`)} />)}
        </div>
      </div>
    )
  }

  if (selected && currentSchol?.hasProgrammes && selectedProgramme) {
    const progs = PROGRAMME_MAP[selected] || []
    const p = progs.find(x => x.id === selectedProgramme)
    if (!p) { setSelectedProgramme(null); return null }
    const meta = PROGRAMME_META[selected] || {}
    const [g1, g2] = BANNER_GRADIENTS[p.id] || BANNER_GRADIENTS[selected] || ['#aa8453', '#7a6030']
    const accent = p.color || '#aa8453'
    const applied = hasApplied(p.id)
    const appliedApp = applied ? getApplication(p.id) : null
    const isEligible = !p.minAggregate || (student?.aggregate ?? 0) >= p.minAggregate
    return (
      <div className="page-container" style={{ paddingTop: 52 }}>
        <button onClick={() => setSelectedProgramme(null)} style={backBtnStyle} onMouseEnter={e => e.currentTarget.style.background='#f0ece4'} onMouseLeave={e => e.currentTarget.style.background='rgba(255,252,248,0.95)'}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
          {meta.backLabel || 'Back'}
        </button>
        <div style={{ borderRadius: 20, overflow: 'hidden', position: 'relative', height: 280, marginBottom: 20, background: `linear-gradient(135deg, ${g1}, ${g2})` }}>
          <div style={{ position: 'absolute', inset: 0, opacity: 0.07 }}><svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="pat-prog" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="1.5" fill="#fff"/></pattern></defs><rect width="100%" height="100%" fill="url(#pat-prog)"/></svg></div>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(0,0,0,0.5), rgba(0,0,0,0.1))' }} />
          <div style={{ position: 'absolute', bottom: 20, left: 20, display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 56, height: 56, borderRadius: 12, background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)', border: '1.5px solid rgba(255,255,255,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>{p.logo}</div>
            <div>
              <p style={{ color: '#fff', fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.2 }}>{p.name}</p>
              <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.8rem', marginTop: 2 }}>{p.provider}</p>
            </div>
          </div>
          {applied && <div style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(5,150,105,0.2)', backdropFilter: 'blur(6px)', border: '1px solid rgba(5,150,105,0.4)', borderRadius: 20, padding: '4px 12px' }}><span style={{ color: '#34d399', fontSize: '0.72rem', fontWeight: 700 }}>Applied</span></div>}
        </div>
        <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #ece6dc', padding: 28, marginBottom: 20 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#1a0e04', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Overview</h2>
          <p style={{ fontSize: '0.88rem', color: '#5c4a38', lineHeight: 1.75, marginBottom: 20 }}>{p.description}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Amount', value: p.amount, icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
              { label: 'Slots', value: p.slots ? `${p.slots} annually` : 'Merit-based', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
              { label: 'Competitiveness', value: p.competitiveness || '—', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
              { label: 'Destination', value: p.destinations?.[0] || '—', icon: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
            ].map(({ label, value, icon }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px', background: '#faf8f5', borderRadius: 12, border: '1px solid #ece6dc' }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={icon}/></svg>
                </div>
                <div>
                  <p style={{ fontSize: '0.68rem', fontWeight: 700, color: '#a09080', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>{label}</p>
                  <p style={{ fontSize: '0.82rem', color: '#1a0e04', fontWeight: 500 }}>{value}</p>
                </div>
              </div>
            ))}
          </div>
          <div style={{ background: student ? (isEligible ? 'rgba(5,150,105,0.05)' : 'rgba(239,68,68,0.05)') : 'rgba(26,23,20,0.03)', border: `1px solid ${student ? (isEligible ? 'rgba(5,150,105,0.2)' : 'rgba(239,68,68,0.2)') : '#ece6dc'}`, borderRadius: 12, padding: '14px 16px', marginBottom: 16 }}>
            <p style={{ fontSize: '0.72rem', fontWeight: 700, color: student ? (isEligible ? '#059669' : '#dc2626') : '#a09080', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              {student ? (isEligible ? '✓ You are eligible' : '✗ You are not eligible') : 'Eligibility Criteria'}
            </p>
            <p style={{ fontSize: '0.82rem', color: '#3a2e24', lineHeight: 1.6 }}>{p.eligibility}</p>
          </div>
          {p.fields?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#a09080', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Fields of Study</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {p.fields.map(f => <span key={f} style={{ fontSize: '0.75rem', fontWeight: 500, color: accent, background: `${accent}10`, border: `1px solid ${accent}28`, borderRadius: 20, padding: '4px 12px' }}>{f}</span>)}
              </div>
            </div>
          )}
          {p.benefits?.length > 0 && (
            <div>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#a09080', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Benefits</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {p.benefits.map(b => <span key={b} style={{ fontSize: '0.75rem', fontWeight: 500, color: '#5c4a38', background: 'rgba(26,23,20,0.05)', border: '1px solid rgba(26,23,20,0.1)', borderRadius: 20, padding: '4px 12px' }}>{b}</span>)}
              </div>
            </div>
          )}
        </div>
        {p.documents?.length > 0 && (
          <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #ece6dc', padding: 24, marginBottom: 20 }}>
            <h2 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1a0e04', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Required Documents</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {p.documents.map((doc, i) => (
                <div key={doc} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 22, height: 22, borderRadius: '50%', background: `${accent}15`, border: `1px solid ${accent}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.68rem', fontWeight: 700, color: accent }}>{i + 1}</span>
                  <span style={{ fontSize: '0.83rem', color: '#3a2e24' }}>{doc}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div style={{ paddingBottom: 24 }}>
          {applied && appliedApp
            ? <button onClick={() => navigate(`/applications/${appliedApp.id}`)} style={{ width: '100%', padding: 14, borderRadius: 14, fontSize: '0.9rem', fontWeight: 700, background: 'rgba(5,150,105,0.09)', color: '#059669', border: '1px solid rgba(5,150,105,0.25)', cursor: 'pointer', fontFamily: 'inherit' }}>View My Application →</button>
            : isEligible
              ? <button onClick={() => navigate(`/apply/${p.id}/step1`)} className="btn-primary btn-full py-3">Apply for this Programme →</button>
              : <div style={{ textAlign: 'center', padding: '18px', background: 'rgba(239,68,68,0.04)', borderRadius: 16, border: '1px solid rgba(239,68,68,0.15)' }}><p style={{ color: '#9e9089', fontSize: '0.88rem', fontWeight: 500 }}>You don't meet the eligibility criteria for this programme</p></div>
          }
        </div>
      </div>
    )
  }

  if (selected) {
    const s = scholarships.find(x => x.id === selected)
    if (!s) { setSelected(null); return null }
    const info = SCHOL_INFO[s.id] || {}
    const applied = hasApplied(s.id)
    const appliedApp = applied ? getApplication(s.id) : null
    const dl = deadlineInfo(s)
    const isClosed = s.status === 'closed'
    const isSoon = s.status === 'opening-soon'
    const [g1, g2] = BANNER_GRADIENTS[s.id] || ['#aa8453', '#7a6030']
    const accent = s.color || '#aa8453'
    return (
      <div className="page-container" style={{ paddingTop: 52 }}>
        <button onClick={() => setSelected(null)} style={backBtnStyle} onMouseEnter={e => { e.currentTarget.style.background='#f0ece4'; e.currentTarget.style.color='#1a0e04' }} onMouseLeave={e => { e.currentTarget.style.background='rgba(255,252,248,0.95)'; e.currentTarget.style.color='#5c4a38' }}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
          Back to Scholarships
        </button>
        <div style={{ borderRadius: 20, overflow: 'hidden', position: 'relative', height: 320, marginBottom: 20, background: `linear-gradient(135deg, ${g1}, ${g2})` }}>
          {s.bgImg && <img src={s.bgImg} alt={s.name} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.display='none'} />}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.1) 60%, transparent 100%)' }} />
          <div style={{ position: 'absolute', bottom: 20, left: 20, display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 56, height: 56, borderRadius: 12, background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)', border: '1.5px solid rgba(255,255,255,0.35)', padding: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {s.logoImg ? <img src={s.logoImg} alt={s.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={e => e.target.style.display='none'} /> : <span style={{ fontSize: 26 }}>{s.logo || ''}</span>}
            </div>
            <div>
              <p style={{ color: '#fff', fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.2 }}>{s.name}</p>
              <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.8rem', marginTop: 2 }}>{s.provider}</p>
            </div>
          </div>
          <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', alignItems: 'center', gap: 4, padding: '4px 12px', borderRadius: 20, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)', border: `1px solid ${dl.dot}50` }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: dl.dot, display: 'inline-block' }} />
            <span style={{ color: dl.dot, fontSize: '0.72rem', fontWeight: 700 }}>{dl.label}</span>
          </div>
          {applied && <div style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(5,150,105,0.2)', backdropFilter: 'blur(6px)', border: '1px solid rgba(5,150,105,0.4)', borderRadius: 20, padding: '4px 12px' }}><span style={{ color: '#34d399', fontSize: '0.72rem', fontWeight: 700 }}>Applied</span></div>}
        </div>
        <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #ece6dc', padding: 28, marginBottom: 20 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#1a0e04', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Overview</h2>
          <p style={{ fontSize: '0.88rem', color: '#5c4a38', lineHeight: 1.75, marginBottom: 24 }}>{info.overview || s.description}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Amount', value: s.amount, icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
              { label: 'Deadline', value: s.deadline, icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
              { label: 'Eligibility', value: s.eligibility, icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
              { label: 'Country', value: info.country || '—', icon: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
              { label: 'Type', value: info.type || 'Scholarship', icon: 'M12 14l9-5-9-5-9 5 9 5z' },
              { label: 'Seats', value: info.seats || '—', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
            ].map(({ label, value, icon }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px', background: '#faf8f5', borderRadius: 12, border: '1px solid #ece6dc' }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={icon}/></svg>
                </div>
                <div>
                  <p style={{ fontSize: '0.68rem', fontWeight: 700, color: '#a09080', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>{label}</p>
                  <p style={{ fontSize: '0.82rem', color: '#1a0e04', fontWeight: 500, lineHeight: 1.4 }}>{value}</p>
                </div>
              </div>
            ))}
          </div>
          {s.benefits?.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#a09080', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Benefits</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {s.benefits.map(b => <span key={b} style={{ fontSize: '0.75rem', fontWeight: 500, color: accent, background: `${accent}10`, border: `1px solid ${accent}28`, borderRadius: 20, padding: '4px 12px' }}>{b}</span>)}
              </div>
            </div>
          )}
          {s.documents?.length > 0 && (
            <div>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#a09080', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Required Documents</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {s.documents.map(d => <span key={d} style={{ fontSize: '0.75rem', fontWeight: 500, color: '#5c4a38', background: 'rgba(26,23,20,0.05)', border: '1px solid rgba(26,23,20,0.1)', borderRadius: 20, padding: '4px 12px' }}>{d}</span>)}
              </div>
            </div>
          )}
        </div>
        {isClosed && s.nextCycle && (
          <div style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 16, padding: '16px 20px', marginBottom: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
            
            <div>
              <p style={{ fontSize: '0.82rem', fontWeight: 700, color: '#92400e', marginBottom: 2 }}>Next Cycle</p>
              <p style={{ fontSize: '0.8rem', color: '#78350f' }}>Applications open {s.nextCycle}</p>
            </div>
          </div>
        )}
        <div style={{ paddingBottom: 24 }}>
          {s.hasProgrammes
            ? <button onClick={() => { setSelected(null); setTimeout(() => { setSelected(s.id) }, 0) }} style={{ width: '100%', padding: 14, borderRadius: 14, fontSize: '0.9rem', fontWeight: 700, background: `${accent}12`, color: accent, border: `1px solid ${accent}30`, cursor: 'pointer', fontFamily: 'inherit' }} onMouseEnter={e => { e.currentTarget.style.background = accent; e.currentTarget.style.color = '#fff' }} onMouseLeave={e => { e.currentTarget.style.background = `${accent}12`; e.currentTarget.style.color = accent }}>View Programmes →</button>
            : applied && appliedApp
              ? <button onClick={() => navigate(`/applications/${appliedApp.id}`)} style={{ width: '100%', padding: 14, borderRadius: 14, fontSize: '0.9rem', fontWeight: 700, background: 'rgba(5,150,105,0.09)', color: '#059669', border: '1px solid rgba(5,150,105,0.25)', cursor: 'pointer', fontFamily: 'inherit' }}>View My Application →</button>
              : isClosed
                ? <div style={{ textAlign: 'center', padding: '18px', background: 'rgba(158,144,137,0.06)', borderRadius: 16, border: '1px solid rgba(158,144,137,0.2)' }}><p style={{ color: '#9e9089', fontSize: '0.88rem', fontWeight: 500 }}>Applications are currently closed</p></div>
                : isSoon
                  ? <div style={{ textAlign: 'center', padding: '18px', background: 'rgba(245,158,11,0.06)', borderRadius: 16, border: '1px solid rgba(245,158,11,0.2)' }}><p style={{ color: '#92400e', fontSize: '0.88rem', fontWeight: 500 }}>Opening soon — check back later</p></div>
                  : <button onClick={() => navigate(`/apply/${s.id}/step1`)} className="btn-primary btn-full py-3">Apply Now →</button>
          }
        </div>
      </div>
    )
  }

  const displayed = eligibleOnly
    ? scholarships.filter(s => !s.minAggregate || (student?.aggregate ?? 0) >= s.minAggregate)
    : scholarships

  return (
    <div className="page-container" style={{ paddingTop: 52 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title" style={{ marginBottom: 6 }}>Scholarships</h1>
        <p style={{ fontSize: '0.88rem', color: '#7a6858' }}>Explore available scholarship opportunities for Bhutanese students</p>
      </div>
      {student && (
        <div style={{ marginBottom: 20 }}>
          <button
            onClick={() => setEligibleOnly(v => !v)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 20, cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, fontFamily: 'inherit', background: eligibleOnly ? '#aa8453' : 'rgba(170,132,83,0.1)', color: eligibleOnly ? '#fff' : '#7a6858', border: eligibleOnly ? 'none' : '1px solid rgba(170,132,83,0.25)', transition: 'all 0.2s' }}>
            {eligibleOnly ? '✓ Eligible only' : 'Show eligible only'}
          </button>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
        {displayed.map(s => (
          <ScholarshipCard
            key={s.id}
            s={s}
            student={student}
            applied={hasApplied(s.id)}
            onSelect={setSelected}
            onApply={id => navigate(`/apply/${id}/step1`)}
          />
        ))}
      </div>
    </div>
  )
}
