import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth, useApplications } from '../hooks/useAuth'
import { mockBCSEADatabase, getAdmissionStatus } from '../data/mockData'
import { useStore } from '../data/useStore'
import { checkEligibility } from '../utils/eligibility'
import { useFavourites } from '../hooks/useFavourites'

const COLLEGE_INFO = {
  sherubtse: {
    overview: 'Sherubtse College is one of the oldest and largest colleges under the Royal University of Bhutan. Located in Kanglung, Trashigang, the college offers programmes in arts, humanities, social sciences, physical sciences, biological sciences, and emerging fields such as Data Science. It is widely recognized for its strong academic tradition and contribution to higher education in Bhutan.',
    established: '1966 (opened 1968)',
    affiliation: 'Royal University of Bhutan',
    location: 'Kanglung, Trashigang',
    website: 'www.sherubtse.edu.bt',
    programmes: ['Data Science and Data Analytics', 'Economics and Political Science', 'Digital Communication and Project Management', 'Physical Sciences', 'Environmental Studies'],
  },
  cst: {
    overview: "The College of Science and Technology is Bhutan's premier engineering institution. Located in Rinchending, Phuentsholing, CST offers internationally recognized programmes in engineering, architecture, and technology, preparing graduates for technical and professional careers.",
    established: '2001',
    affiliation: 'Royal University of Bhutan',
    location: 'Rinchending, Phuentsholing',
    website: 'www.cst.edu.bt',
    programmes: ['Civil Engineering', 'Electrical Engineering', 'Electronics and Communication Engineering', 'Information Technology', 'Software Engineering', 'Architecture', 'Renewable Energy'],
  },
  gcbs: {
    overview: "Gedu College of Business Studies is Bhutan's leading institution for business and management education. Established after the transfer of the Department of Commerce from Sherubtse College, GCBS focuses on producing graduates with strong business knowledge, leadership skills, and industry relevance.",
    established: '2008',
    affiliation: 'Royal University of Bhutan',
    location: 'Gedu, Chukha',
    website: 'www.gcbs.edu.bt',
    programmes: ['Accounting', 'Finance', 'Marketing', 'Business Administration', 'Economics'],
  },
  gcit: {
    overview: 'GCIT is a specialized technology college dedicated to computing, software technology, and interactive design. Originally established in Gyalpozhing, Mongar, the college now operates from Kabesa, Thimphu and focuses on developing future-ready technology professionals.',
    established: '2017',
    affiliation: 'Royal University of Bhutan',
    location: 'Kabesa, Thimphu',
    website: 'www.gcit.edu.bt',
  },
  jnec: {
    overview: "Jigme Namgyel Engineering College is one of Bhutan's leading technical institutions under the Royal University of Bhutan. Located in Dewathang, Samdrup Jongkhar, the college plays a key role in producing skilled engineers and technical professionals who contribute to the country's infrastructure and development.",
    established: '1974',
    affiliation: 'Royal University of Bhutan',
    location: 'Dewathang, Samdrup Jongkhar',
    website: 'www.jnec.edu.bt',
  },
  cnr: {
    overview: 'The College of Natural Resources is a specialized institution under the Royal University of Bhutan dedicated to sustainable development and natural resource management. Located in Lobesa, Punakha, the college provides education and research opportunities in agriculture, forestry, animal sciences, and related fields.',
    established: '1992',
    affiliation: 'Royal University of Bhutan',
    location: 'Lobesa, Punakha',
    website: 'www.cnr.edu.bt',
  },
  pce: {
    overview: 'Paro College of Education is a premier teacher education institution in Bhutan. As a constituent college of the Royal University of Bhutan, it focuses on developing highly qualified teachers, educational leaders, and researchers who contribute to the advancement of education in the country.',
    established: '1975',
    affiliation: 'Royal University of Bhutan',
    location: 'Paro',
    website: 'www.pce.edu.bt',
  },
  sce: {
    overview: "Samtse College of Education is one of Bhutan's oldest teacher education institutions and a constituent college of the Royal University of Bhutan. The college is dedicated to preparing competent and professional educators through quality teaching, research, and community engagement.",
    established: '1968',
    affiliation: 'Royal University of Bhutan',
    location: 'Samtse',
    website: 'www.sce.edu.bt',
  },
}

const LOGOS = {
  sherubtse: '/assets/sherubtse.png',
  gcbs:      '/assets/gcbs.png',
  gcit:      '/assets/gcit.png',
  cst:       '/assets/cst.png',
  jnec:      '/assets/jnec.png',
  cnr:       '/assets/cnr.png',
  pce:       '/assets/pce.png',
  sce:       '/assets/sce.png',
}
const CAMPUS = {
  sherubtse: '/assets/sherubtse-campus.jpg.jpeg',
  gcbs:      '/assets/gcbs-campus.jpg.jpeg',
  gcit:      '/assets/gcit-campus.jpg.jpeg',
  cst:       '/assets/cst-campus.jpg.jpeg',
  jnec:      '/assets/jnec-campus.jpg.jpeg',
  cnr:       '/assets/cnr-campus.jpg.jpeg',
  pce:       '/assets/pce-campus.jpg.jpeg',
  sce:       '/assets/sce-campus.jpg.jpeg',
}

// ── College card (UCLA-style) ──────────────────────────────
function CollegeCard({ college, courseCount, onSelect }) {
  const [imgErr, setImgErr] = useState(false)
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onClick={() => onSelect(college.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: '20px', overflow: 'hidden', cursor: 'pointer', background: '#fff',
        boxShadow: hovered ? '0 12px 40px rgba(26,15,4,0.15)' : '0 2px 12px rgba(26,15,4,0.07)',
        transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        transition: 'all 0.25s ease', border: '1px solid #ece6dc',
      }}
    >
      {/* Campus photo */}
      <div style={{ position: 'relative', height: '200px', overflow: 'hidden', background: '#e8e3dc' }}>
        {!imgErr
          ? <img src={CAMPUS[college.id]} alt={college.name}
              onError={() => setImgErr(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease', transform: hovered ? 'scale(1.04)' : 'scale(1)' }} />
          : <div style={{ width: '100%', height: '100%', background: `linear-gradient(135deg, ${college.color || '#aa8453'}33, ${college.color || '#aa8453'}66)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M3 7l9-4 9 4M6 21V7m12 14V7M9 21v-4h6v4"/></svg>
            </div>
        }

        {/* Dark gradient overlay at bottom */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '80px', background: 'linear-gradient(to top, rgba(0,0,0,0.45), transparent)', pointerEvents: 'none' }} />

        {/* Logo badge — bottom left */}
        <div style={{ position: 'absolute', bottom: '14px', left: '14px', width: '52px', height: '52px', borderRadius: '12px', background: '#fff', padding: '5px', boxShadow: '0 2px 10px rgba(0,0,0,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          {LOGOS[college.id]
            ? <img src={LOGOS[college.id]} alt={college.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
            : null}
          <div style={{ display: LOGOS[college.id] ? 'none' : 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', background: college.color || '#aa8453', borderRadius: '8px', color: '#fff', fontWeight: 800, fontSize: '1rem' }}>
            {(college.shortName || college.name || '?').charAt(0)}
          </div>
        </div>

        {/* Course count pill — top right */}
        <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)', borderRadius: '20px', padding: '3px 10px' }}>
          <span style={{ color: '#fff', fontSize: '0.7rem', fontWeight: 600 }}>{courseCount} programme{courseCount !== 1 ? 's' : ''}</span>
        </div>

        {/* Admission status pill — top left */}
        {(() => {
          const adm = getAdmissionStatus(college.admissionDeadline)
          if (!adm) return null
          return (
            <div style={{ position: 'absolute', top: '12px', left: '12px', background: adm.closed ? 'rgba(0,0,0,0.60)' : 'rgba(0,0,0,0.50)', backdropFilter: 'blur(6px)', borderRadius: '20px', padding: '3px 10px', border: `1px solid ${adm.color}50` }}>
              <span style={{ color: adm.color, fontSize: '0.68rem', fontWeight: 700 }}>
                {adm.closed ? 'Closed' : adm.urgent ? adm.label : adm.days <= 14 ? adm.label : adm.label}
              </span>
            </div>
          )
        })()}
      </div>

      {/* Info */}
      <div style={{ padding: '16px 18px 18px' }}>
        <h3 style={{ fontWeight: 800, fontSize: '1rem', color: '#1a0e04', marginBottom: '4px', lineHeight: 1.3 }}>{college.name}</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#a09080" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
          </svg>
          <span style={{ fontSize: '0.78rem', color: '#a09080' }}>{college.location}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px' }}>
          {college.established && (
            <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#aa8453', background: 'rgba(170,132,83,0.1)', border: '1px solid rgba(170,132,83,0.25)', borderRadius: '20px', padding: '2px 10px' }}>
              Est. {college.established}
            </span>
          )}
          {college.admissionDeadline && (() => {
            const adm = getAdmissionStatus(college.admissionDeadline)
            return (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.68rem', fontWeight: 700, color: adm.color, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)', borderRadius: '20px', padding: '3px 10px', border: `1px solid ${adm.color}50` }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: adm.color, flexShrink: 0, display: 'inline-block' }} />
                {adm.closed ? `Closed · ${college.admissionDeadline}` : adm.urgent ? `${adm.label} · ${college.admissionDeadline}` : adm.days <= 14 ? `${adm.label} · ${college.admissionDeadline}` : `Open · ${college.admissionDeadline}`}
              </span>
            )
          })()}
        </div>
      </div>
    </div>
  )
}

// ── Course card (existing design) ─────────────────────────
function CourseCard({ course, college, student, applied, appliedApp, navigate, isFav, onToggleFav }) {
  const elig = student ? checkEligibility(student, course) : null
  const adm = getAdmissionStatus(college?.admissionDeadline)
  const [hovered, setHovered] = useState(false)
  const [heartPop, setHeartPop] = useState(false)

  const handleFav = e => {
    e.stopPropagation()
    onToggleFav(course.id)
    setHeartPop(true)
    setTimeout(() => setHeartPop(false), 300)
  }

  return (
    <div onClick={() => navigate(`/courses/${course.id}`)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: '#fff', border: '1px solid #ece6dc', borderRadius: '18px', overflow: 'hidden', cursor: 'pointer',
        boxShadow: hovered ? '0 8px 28px rgba(26,15,4,0.11)' : '0 1px 6px rgba(26,15,4,0.05)',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)', transition: 'all 0.2s', display: 'flex', flexDirection: 'column',
      }}>
      {/* Header strip with logo */}
      <div style={{ height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: `linear-gradient(135deg, ${college?.color || '#aa8453'}18, ${college?.color || '#aa8453'}38)`, borderBottom: '1px solid #f0ede8' }}>
        <div style={{ width: '76px', height: '76px', borderRadius: '12px', background: '#fff', padding: '7px', boxShadow: `0 4px 14px ${college?.color || '#aa8453'}28`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img src={LOGOS[course.collegeId]} alt={college?.shortName} style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={e => { e.target.style.display='none' }} />
        </div>

        {/* Admission status — top left */}
        {adm && (
          <div style={{ position: 'absolute', top: 10, left: 10, background: adm.bg, border: `1px solid ${adm.border}`, borderRadius: 20, padding: '3px 10px' }}>
            <span style={{ color: adm.color, fontSize: '0.65rem', fontWeight: 700 }}>
              {adm.closed ? 'Closed' : adm.urgent ? adm.label : adm.days <= 14 ? adm.label : 'Open'}
            </span>
          </div>
        )}

        {/* Top right: applied badge OR heart button */}
        {applied ? (
          <div style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(5,150,105,0.12)', border: '1px solid rgba(5,150,105,0.3)', borderRadius: 20, padding: '3px 10px' }}>
            <span style={{ color: '#059669', fontSize: '0.65rem', fontWeight: 700 }}>✓ Applied</span>
          </div>
        ) : (
          <button
            onClick={handleFav}
            title={isFav ? 'Remove from favourites' : 'Save to favourites'}
            style={{
              position: 'absolute', top: 8, right: 8,
              width: 30, height: 30, borderRadius: '50%',
              background: isFav ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.85)',
              border: isFav ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(255,255,255,0.6)',
              backdropFilter: 'blur(4px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', transition: 'all 0.15s',
              transform: heartPop ? 'scale(1.25)' : 'scale(1)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24"
              fill={isFav ? '#ef4444' : 'none'}
              stroke={isFav ? '#ef4444' : '#5c5349'}
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
        )}
      </div>

      <div style={{ padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <p style={{ fontSize: '0.7rem', fontWeight: 600, color: '#a09080', marginBottom: '4px' }}>{college?.shortName || college?.name}</p>
        <h3 style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1a0e04', lineHeight: 1.35, marginBottom: '8px', flex: 1 }}>{course.name}</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '8px' }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#a09080" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          <span style={{ fontSize: '0.73rem', color: '#a09080' }}>{course.duration}</span>
          {elig && !applied && (
            <span style={{ marginLeft: 'auto', fontSize: '0.68rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: elig.eligible ? 'rgba(5,150,105,0.08)' : 'rgba(239,68,68,0.07)', color: elig.eligible ? '#059669' : '#ef4444', border: `1px solid ${elig.eligible ? 'rgba(5,150,105,0.2)' : 'rgba(239,68,68,0.15)'}` }}>
              {elig.eligible ? '✓ Eligible' : '✗ Not eligible'}
            </span>
          )}
        </div>
        {course.description && (
          <p style={{ fontSize: '0.75rem', color: '#7a6a5a', lineHeight: 1.55, marginBottom: '12px' }}>
            {course.description.length > 90 ? course.description.slice(0, 90) + '…' : course.description}
          </p>
        )}
        {applied && appliedApp ? (
          <button onClick={e => { e.stopPropagation(); navigate(`/applications/${appliedApp.id}`) }}
            style={{ width: '100%', padding: '8px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 600, background: 'rgba(5,150,105,0.09)', color: '#059669', border: '1px solid rgba(5,150,105,0.22)', cursor: 'pointer' }}>
            ✓ Applied — View
          </button>
        ) : adm?.closed ? (
          <button onClick={e => { e.stopPropagation(); handleFav(e) }}
            style={{ width: '100%', padding: '8px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', border: isFav ? '1px solid rgba(239,68,68,0.3)' : '1px solid #e8e3dc', background: isFav ? 'rgba(239,68,68,0.07)' : 'rgba(26,23,20,0.04)', color: isFav ? '#ef4444' : '#9e9089', transition: 'all 0.15s' }}>
            {isFav ? '♥ Saved to Favourites' : '♡ Save to Favourites'}
          </button>
        ) : (
          <button onClick={e => { e.stopPropagation(); navigate(`/courses/${course.id}`) }}
            style={{ width: '100%', padding: '8px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 600, background: elig?.eligible ? '#1a1714' : 'rgba(26,23,20,0.05)', color: elig?.eligible ? '#f7f4ef' : '#1a1714', border: '1px solid #e8e3dc', cursor: 'pointer', transition: 'all 0.15s' }}>
            {elig?.eligible ? 'Apply →' : 'View Details →'}
          </button>
        )}
      </div>
    </div>
  )
}

// ── Main page ──────────────────────────────────────────────
export default function Courses() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { hasApplied, getApplication } = useApplications(user?.indexNumber)
  const { colleges, courses } = useStore()
  const { isFav, toggle: toggleFav } = useFavourites()
  const location = useLocation()
  const [student, setStudent] = useState(null)
  const [selectedCollege, setSelectedCollege] = useState(location.state?.college || null)   // null = show college grid
  const [search, setSearch] = useState('')
  const [eligibleOnly, setEligibleOnly] = useState(false)

  useEffect(() => {
    if (user?.indexNumber) setStudent(mockBCSEADatabase[user.indexNumber] || null)
  }, [user])

  // ── College grid view ────────────────────────────────────
  if (!selectedCollege) {
    const filteredColleges = colleges.filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.location || '').toLowerCase().includes(search.toLowerCase())
    )

    return (
      <div className="page-container">
        <div className="mb-6">
          <h1 className="section-title text-2xl">Colleges</h1>
          <p className="section-subtitle">Explore RUB colleges and their programmes</p>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: '24px' }}>
          <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#a09080', width: '16px', height: '16px' }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input className="input-field" style={{ paddingLeft: '40px' }} placeholder="Search colleges or locations…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {/* College cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {filteredColleges.map(college => {
            const courseCount = courses.filter(c => c.collegeId === college.id).length
            return (
              <CollegeCard key={college.id} college={college} courseCount={courseCount}
                onSelect={setSelectedCollege} />
            )
          })}
        </div>
      </div>
    )
  }

  // ── Courses view (after selecting a college) ─────────────
  const college = colleges.find(c => c.id === selectedCollege)
  const collegeCourses = courses.filter(c => c.collegeId === selectedCollege)

  return (
    <div className="page-container" style={{ paddingTop: '52px' }}>
      {/* Fixed floating back button */}
      <button
        onClick={() => setSelectedCollege(null)}
        style={{
          position: 'fixed', top: '110px', left: '24px', zIndex: 100,
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          background: 'rgba(255,252,248,0.95)', backdropFilter: 'blur(10px)',
          border: '1px solid #e0d9cf', borderRadius: '20px',
          padding: '8px 16px', cursor: 'pointer',
          color: '#5c4a38', fontSize: '0.82rem', fontWeight: 600,
          fontFamily: 'inherit', boxShadow: '0 2px 16px rgba(26,15,4,0.12)',
          transition: 'all 0.15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = '#f0ece4'; e.currentTarget.style.color = '#1a0e04' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,252,248,0.95)'; e.currentTarget.style.color = '#5c4a38' }}
      >
        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
        Back to Colleges
      </button>

      {/* Back + header */}
      <div style={{ marginBottom: '24px' }}>

        {/* College hero banner */}
        <div style={{ borderRadius: '20px', overflow: 'hidden', position: 'relative', height: '360px', marginBottom: '20px', background: '#e8e3dc' }}>
          <img src={CAMPUS[selectedCollege]} alt={college?.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { e.target.style.display='none' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.2) 100%)' }} />
          <div style={{ position: 'absolute', bottom: '20px', left: '20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: '12px', background: '#fff', padding: '5px', boxShadow: '0 2px 10px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img src={LOGOS[selectedCollege]} alt={college?.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={e => { e.target.style.display='none' }} />
            </div>
            <div>
              <p style={{ color: '#fff', fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.2 }}>{college?.name}</p>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.78rem', marginTop: '2px' }}>{college?.location}</p>
            </div>
          </div>
        </div>

        {/* Overview section */}
        {COLLEGE_INFO[selectedCollege] && (() => {
          const info = COLLEGE_INFO[selectedCollege]
          return (
            <div style={{ background: '#fff', borderRadius: '20px', border: '1px solid #ece6dc', padding: '28px', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#1a0e04', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Overview</h2>
              <p style={{ fontSize: '0.88rem', color: '#5c4a38', lineHeight: 1.75, marginBottom: 20 }}>
                {info.overview}
              </p>
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                {info.established && (
                  <div>
                    <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#a09080', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>Established</p>
                    <p style={{ fontSize: '0.82rem', color: '#1a0e04', fontWeight: 600 }}>{info.established}</p>
                  </div>
                )}
                {info.location && (
                  <div>
                    <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#a09080', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>Location</p>
                    <p style={{ fontSize: '0.82rem', color: '#1a0e04', fontWeight: 600 }}>{info.location}</p>
                  </div>
                )}
                {info.website && (
                  <div>
                    <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#a09080', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>Website</p>
                    <p style={{ fontSize: '0.82rem', color: '#aa8453', fontWeight: 600 }}>{info.website}</p>
                  </div>
                )}
              </div>
            </div>
          )
        })()}
      </div>

      {/* Search + filter */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} width="14" height="14" fill="none" stroke="#a09080" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input className="input-field" style={{ paddingLeft: 36, fontSize: '0.85rem' }} placeholder="Search programmes…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {student && (
          <button
            onClick={() => setEligibleOnly(v => !v)}
            style={{ padding: '10px 16px', borderRadius: 20, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', border: eligibleOnly ? 'none' : '1px solid rgba(170,132,83,0.3)', background: eligibleOnly ? '#aa8453' : 'rgba(170,132,83,0.08)', color: eligibleOnly ? '#fff' : '#7a6858', whiteSpace: 'nowrap' }}
          >
            {eligibleOnly ? '✓ Eligible only' : 'Eligible only'}
          </button>
        )}
      </div>

      {/* Course grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
        {collegeCourses
          .filter(c => {
            if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false
            if (eligibleOnly && student) return checkEligibility(student, c).eligible
            return true
          })
          .map(course => {
            const applied = hasApplied(course.id)
            const appliedApp = applied ? getApplication(course.id) : undefined
            return (
              <CourseCard key={course.id} course={course} college={college} student={student}
                applied={applied} appliedApp={appliedApp} navigate={navigate}
                isFav={isFav(course.id)} onToggleFav={toggleFav} />
            )
          })
        }
      </div>
    </div>
  )
}
