import { useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth, useApplications } from '../hooks/useAuth'
import { students, getAdmissionStatus } from '../data/mockData'
import { useStore } from '../data/useStore'
import { checkEligibility } from '../utils/eligibility'
import { getTCConfig, getTCEnrollment, autoAssignTestCenter } from '../data/tcStore'

// ── College rich content ───────────────────────────────────
const COLLEGE_META = {
  sherubtse: {
    tagline: 'Where Knowledge Meets Heritage',
    overview: 'Sherubtse College is the oldest and most prestigious liberal arts college in Bhutan, nestled in the scenic hills of Kanglung, Trashigang. Established in 1966, it offers a rich academic tradition blending humanities, sciences, and emerging fields like Data Science.',
    highlights: ['Rich 50+ year academic legacy', 'Scenic mountain campus', 'Strong research culture', 'Arts, Sciences & Emerging Tech'],
    color: '#1a56db',
    campus: '/assets/sherubtse-campus.jpg.jpeg',
    logo: '/assets/sherubtse.png',
  },
  gcbs: {
    tagline: "Bhutan's Centre for Business Excellence",
    overview: "Gedu College of Business Studies is Bhutan's leading institution for business and management education. Located in Gedu, Chukha, GCBS produces graduates equipped with strong business acumen, leadership skills, and industry-ready competencies.",
    highlights: ['Specialised business education', 'Industry partnerships', 'Entrepreneurship culture', 'Finance, Marketing & Management'],
    color: '#0891b2',
    campus: '/assets/gcbs-campus.jpg.jpeg',
    logo: '/assets/gcbs.png',
  },
  gcit: {
    tagline: 'Building Bhutan\'s Digital Future',
    overview: 'GCIT is a specialised technology college dedicated to computing, software, and interactive design. Based in Kabesa, Thimphu, it focuses on developing future-ready technology professionals who drive Bhutan\'s digital transformation.',
    highlights: ['Cutting-edge tech curriculum', 'Thimphu-based campus', 'Software & Interactive Design', 'Industry-aligned projects'],
    color: '#7c3aed',
    campus: '/assets/gcit-campus.jpg.jpeg',
    logo: '/assets/gcit.png',
  },
  cst: {
    tagline: "Bhutan's Premier Engineering Institution",
    overview: "The College of Science and Technology is Bhutan's premier engineering institution. Located in Rinchending, Phuentsholing, CST offers internationally recognised programmes in engineering, architecture, and technology.",
    highlights: ['Internationally recognised degrees', 'State-of-the-art labs', 'Engineering & Architecture', 'Industry internship programmes'],
    color: '#059669',
    campus: '/assets/cst-campus.jpg.jpeg',
    logo: '/assets/cst.png',
  },
  jnec: {
    tagline: 'Engineering Bhutan Since 1974',
    overview: "Jigme Namgyel Engineering College is one of Bhutan's leading technical institutions. Located in Dewathang, Samdrup Jongkhar, JNEC plays a key role in producing skilled engineers who contribute to Bhutan's infrastructure and development.",
    highlights: ['50+ years of engineering excellence', 'East Bhutan campus', 'Civil, Mechanical & Electrical', 'Hands-on technical training'],
    color: '#dc2626',
    campus: '/assets/jnec-campus.jpg.jpeg',
    logo: '/assets/jnec.png',
  },
  cnr: {
    tagline: 'Nurturing Sustainable Futures',
    overview: 'The College of Natural Resources is dedicated to sustainable development and natural resource management. Located in Lobesa, Punakha, CNR provides education and research in agriculture, forestry, animal sciences, and environmental studies.',
    highlights: ['Sustainable development focus', 'Beautiful Punakha campus', 'Agriculture & Forestry', 'Environmental research'],
    color: '#65a30d',
    campus: '/assets/cnr-campus.jpg.jpeg',
    logo: '/assets/cnr.png',
  },
  pce: {
    tagline: 'Shaping Bhutan\'s Educators',
    overview: "Paro College of Education is a premier teacher education institution in Bhutan. As a constituent college of RUB, PCE develops highly qualified teachers, educational leaders, and researchers who advance education across the country.",
    highlights: ['Premier teacher training', 'Paro valley campus', 'Educational leadership', 'Research & pedagogy focus'],
    color: '#d97706',
    campus: '/assets/pce-campus.jpg.jpeg',
    logo: '/assets/pce.png',
  },
  sce: {
    tagline: 'Teaching Excellence Since 1968',
    overview: "Samtse College of Education is one of Bhutan's oldest teacher education institutions. Dedicated to preparing competent and professional educators through quality teaching, research, and community engagement.",
    highlights: ['One of Bhutan\'s oldest colleges', 'Community-focused education', 'Bilingual teaching competency', 'Rural education expertise'],
    color: '#0ea5e9',
    campus: '/assets/sce-campus.jpg.jpeg',
    logo: '/assets/sce.png',
  },
}

function FileUpload({ label, desc, value, onChange, accent }) {
  const ref = useRef(null)
  return (
    <div>
      <label className="block text-sm font-semibold mb-1" style={{ color: '#1a1714' }}>{label}</label>
      <p className="text-xs mb-2" style={{ color: '#9e9089' }}>{desc}</p>
      <div onClick={() => ref.current?.click()} className="w-full flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all"
        style={{ background: value ? 'rgba(5,150,105,0.06)' : 'rgba(26,23,20,0.03)', border: value ? '1.5px dashed #059669' : '1.5px dashed #d6cfc6' }}>
        <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: value ? 'rgba(5,150,105,0.12)' : 'rgba(26,23,20,0.06)' }}>
          {value
            ? <svg className="w-5 h-5" fill="none" stroke="#059669" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
            : <svg className="w-5 h-5" fill="none" stroke="#9e9089" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
          }
        </div>
        <div className="flex-1 min-w-0">
          {value
            ? <><p className="text-sm font-semibold truncate" style={{ color: '#059669' }}>{value.name}</p><p className="text-xs" style={{ color: '#9e9089' }}>{(value.size/1024).toFixed(1)} KB · Uploaded</p></>
            : <><p className="text-sm font-medium" style={{ color: '#5c5349' }}>Tap to upload</p><p className="text-xs" style={{ color: '#9e9089' }}>PDF, JPG, PNG — max 5MB</p></>
          }
        </div>
        {value && <button type="button" onClick={e => { e.stopPropagation(); onChange(null) }}
          className="text-xs px-2 py-1 rounded-lg flex-shrink-0" style={{ background: 'rgba(239,68,68,0.08)', color: '#ef4444' }}>Remove</button>}
      </div>
      <input ref={ref} type="file" accept="image/*,.pdf" className="hidden" onChange={e => onChange(e.target.files?.[0] || null)} />
    </div>
  )
}

export default function CourseDetail() {
  const { courses, colleges } = useStore()
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { hasApplied, submitApplication, applications } = useApplications(user?.indexNumber)
  const [applying, setApplying] = useState(false)
  const [cidFile, setCidFile] = useState(null)
  const [stcFile, setStcFile] = useState(null)
  const [tcPrefs, setTcPrefs] = useState([])
  const [selfFinance, setSelfFinance] = useState(null) // null = unanswered, true/false
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submittedAppId, setSubmittedAppId] = useState(null)
  const [imgErr, setImgErr] = useState(false)

  const course   = courses.find(c => c.id === id)
  const college  = course ? colleges.find(c => c.id === course.collegeId) : null
  const student  = students.find(s => s.indexNumber === user?.indexNumber)
  const elig     = student && course ? checkEligibility(student, course) : null
  const applied  = hasApplied(id) || submitted
  const existingApp = applications?.find(a => {
    const cid = a.courseId && typeof a.courseId === 'object' ? a.courseId.courseId : a.courseId
    return cid === id
  })
  const viewAppId = submittedAppId || existingApp?.id
  const meta     = COLLEGE_META[course?.collegeId] || {}
  const accent   = meta.color || college?.color || '#aa8453'
  const adm      = getAdmissionStatus(college?.admissionDeadline)

  const isTestCenter = course?.collegeId === 'gcit' || course?.collegeId === 'cst' || course?.collegeId === 'gcbs'
  const isMerit      = course?.collegeId === 'sherubtse'

  const tcConfig     = course?.collegeId ? getTCConfig(course.collegeId) : []
  const tcEnrollment = course?.collegeId ? getTCEnrollment(course.collegeId) : {}
  const adminCenters = tcConfig.filter(c => c.enabled !== false)

  const toggleTcPref = (center) => {
    setTcPrefs(prev =>
      prev.includes(center)
        ? prev.filter(c => c !== center)
        : prev.length < 3 ? [...prev, center] : prev
    )
  }

  if (!course) return (
    <div className="page-container text-center py-20">
      <div className="mb-4 flex justify-center"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 15s1.5-2 4-2 4 2 4 2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg></div>
      <p style={{ color: '#5c5349' }}>Course not found</p>
      <button onClick={() => navigate('/courses')} className="btn-primary mt-4">Back to Courses</button>
    </div>
  )

  const handleSubmit = async () => {
    if (!cidFile || !stcFile) return
    if (isTestCenter && tcPrefs.length === 0) return
    if (selfFinance === null) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 1200))
    const app = submitApplication(course.id, {
      courseName: course.name,
      college: college?.name,
      type: 'course',
      aggregate: student?.aggregate ?? null,
      selfFinance,
      ...(isTestCenter ? { testCenterPrefs: tcPrefs, ...autoAssignTestCenter(course.collegeId, tcPrefs) } : {}),
      ...(isMerit      ? { meritStatus: 'pending' } : {}),
      docs: { cidFile: cidFile.name, stcFile: stcFile.name },
    })
    setLoading(false)
    setSubmittedAppId(app?.id || null)
    setSubmitted(true)
    setApplying(false)
  }

  return (
    <div style={{ background: '#f7f4ef', minHeight: '100vh', paddingBottom: 100 }}>
      {/* Back button */}
      <button
        onClick={() => navigate('/courses', { state: { college: course?.collegeId } })}
        style={{
          position: 'fixed', top: 110, left: 24, zIndex: 100,
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: 'rgba(255,252,248,0.95)', backdropFilter: 'blur(10px)',
          border: '1px solid #e0d9cf', borderRadius: 20,
          padding: '8px 16px', cursor: 'pointer',
          color: '#5c4a38', fontSize: '0.82rem', fontWeight: 600,
          fontFamily: 'inherit', boxShadow: '0 2px 16px rgba(26,15,4,0.12)',
          transition: 'all 0.15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = '#f0ece4'; e.currentTarget.style.color = '#1a0e04' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,252,248,0.95)'; e.currentTarget.style.color = '#5c4a38' }}
      >
        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/>
        </svg>
        All Courses
      </button>

      {/* ── Hero Banner ── */}
      <div style={{ position: 'relative', height: 280, overflow: 'hidden', background: `linear-gradient(135deg, ${accent}dd, ${accent}88)` }}>
        {!imgErr && meta.campus && (
          <img
            src={meta.campus}
            alt={college?.name}
            onError={() => setImgErr(true)}
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.55)' }}
          />
        )}
        {/* Gradient overlay */}
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.15) 60%, transparent 100%)` }} />

        {/* Course info on hero */}
        <div style={{ position: 'absolute', bottom: 24, left: 20, right: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
            {/* College logo */}
            <div style={{ width: 44, height: 44, borderRadius: 10, background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)', border: '1.5px solid rgba(255,255,255,0.35)', padding: 5, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {meta.logo && <img src={meta.logo} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={e => e.target.style.display = 'none'} />}
            </div>
            <div>
              <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{college?.shortName || college?.name}</p>
              {meta.tagline && <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 11 }}>{meta.tagline}</p>}
            </div>
          </div>
          <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.35rem', lineHeight: 1.25, marginBottom: 8 }}>{course.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {college?.location && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>
                {college.location}
              </span>
            )}
            {course.duration && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>
                ⏱ {course.duration}
              </span>
            )}
            {elig && (
              <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: elig.eligible ? 'rgba(52,211,153,0.25)' : 'rgba(239,68,68,0.25)', color: elig.eligible ? '#34d399' : '#f87171', border: `1px solid ${elig.eligible ? 'rgba(52,211,153,0.4)' : 'rgba(239,68,68,0.4)'}` }}>
                {elig.eligible ? 'Eligible' : 'Not Eligible'}
              </span>
            )}
          </div>
        </div>

        {/* Admission status pill — top right */}
        {adm && (
          <div style={{ position: 'absolute', top: 70, right: 16, display: 'flex', alignItems: 'center', gap: 4, padding: '4px 12px', borderRadius: 20, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)', border: `1px solid ${adm.color}50` }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: adm.color, display: 'inline-block' }} />
            <span style={{ color: adm.color, fontSize: '0.7rem', fontWeight: 700 }}>
              {adm.closed ? 'Closed' : adm.urgent ? `${adm.label}` : adm.days <= 14 ? `${adm.label}` : 'Open'}
            </span>
          </div>
        )}
      </div>

      <div style={{ maxWidth: 680, margin: '0 auto', padding: '0 16px' }}>

        {/* ── Quick stats strip ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, margin: '16px 0' }}>
          {[
            { label: 'Seats', value: course.seats ? `${course.seats} seats` : '—', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
            { label: 'Duration', value: course.duration || '—', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
            { label: 'Min. Aggregate', value: course.minAggregate ? `${course.minAggregate}%` : course.eligibility?.minAggregate ? `${course.eligibility.minAggregate}%` : '—', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
          ].map(({ label, value, icon }) => (
            <div key={label} style={{ background: '#fff', borderRadius: 14, padding: '12px 14px', border: '1px solid #ece6dc', textAlign: 'center' }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: `${accent}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={icon}/></svg>
              </div>
              <p style={{ fontSize: 11, color: '#9e9089', marginBottom: 2 }}>{label}</p>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#1a1714' }}>{value}</p>
            </div>
          ))}
        </div>

        {/* ── Admission deadline banner ── */}
        {adm && (
          <div style={{ borderRadius: 14, padding: '14px 16px', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 12, background: adm.bg, border: `1px solid ${adm.border}` }}>
            
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, color: adm.color }}>
                {adm.closed ? 'Admissions Closed' : adm.urgent ? `Closing Soon — ${adm.label}` : adm.days <= 14 ? `Deadline Approaching — ${adm.label}` : 'Admissions Open'}
              </p>
              <p style={{ fontSize: 12, color: '#5c5349', marginTop: 2 }}>
                {adm.closed ? `The deadline of ${college?.admissionDeadline} has passed.` : `Application deadline: ${college?.admissionDeadline}`}
              </p>
            </div>
          </div>
        )}

        {/* ── About the College ── */}
        {meta.overview && (
          <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #ece6dc', padding: '22px 20px', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 4, height: 20, borderRadius: 4, background: accent }} />
              <h2 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#1a0e04', textTransform: 'uppercase', letterSpacing: '0.06em' }}>About {college?.shortName || college?.name}</h2>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#5c4a38', lineHeight: 1.75, marginBottom: 18 }}>{meta.overview}</p>

            {/* Highlights */}
            {meta.highlights && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {meta.highlights.map(h => (
                  <div key={h} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 10, background: `${accent}08`, border: `1px solid ${accent}20` }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: accent, flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: '#3a2e24', fontWeight: 500 }}>{h}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── About this Programme ── */}
        {course.description && (
          <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #ece6dc', padding: '22px 20px', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 4, height: 20, borderRadius: 4, background: accent }} />
              <h2 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#1a0e04', textTransform: 'uppercase', letterSpacing: '0.06em' }}>About this Programme</h2>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#5c4a38', lineHeight: 1.75, marginBottom: course.highlights?.length ? 16 : 0 }}>{course.description}</p>

            {/* Course highlights if available */}
            {course.highlights?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                {course.highlights.map(h => (
                  <span key={h} style={{ fontSize: 12, fontWeight: 500, color: accent, background: `${accent}10`, border: `1px solid ${accent}25`, borderRadius: 20, padding: '3px 12px' }}>{h}</span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Eligibility ── */}
        <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #ece6dc', padding: '22px 20px', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <div style={{ width: 4, height: 20, borderRadius: 4, background: accent }} />
            <h2 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#1a0e04', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Eligibility Requirements</h2>
          </div>

          {/* Aggregate bar */}
          {(course.eligibility?.minAggregate || course.minAggregate) && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#1a1714' }}>Minimum Aggregate</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {student?.aggregate && (
                    <span style={{ fontSize: 12, fontWeight: 700, color: elig?.eligible ? '#059669' : '#ef4444' }}>
                      {elig?.eligible ? '✓' : '✗'} Yours: {student.aggregate}%
                    </span>
                  )}
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1a1714' }}>
                    {course.eligibility?.minAggregate || course.minAggregate}% required
                  </span>
                </div>
              </div>
              <div style={{ height: 8, borderRadius: 99, overflow: 'hidden', background: '#f0ede8' }}>
                <div style={{
                  height: '100%', borderRadius: 99,
                  width: student?.aggregate
                    ? `${Math.min(100, (student.aggregate / (course.eligibility?.minAggregate || course.minAggregate || 100)) * 100)}%`
                    : '0%',
                  background: elig?.eligible ? '#34d399' : '#f87171',
                  transition: 'width 0.6s ease',
                }} />
              </div>
            </div>
          )}

          {/* Stream requirements */}
          {course.eligibility?.streams?.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#7a6858', marginBottom: 6 }}>Eligible Streams</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {course.eligibility.streams.map(s => (
                  <span key={s} style={{ fontSize: 12, fontWeight: 500, color: accent, background: `${accent}12`, border: `1px solid ${accent}25`, borderRadius: 20, padding: '3px 10px' }}>{s}</span>
                ))}
              </div>
            </div>
          )}

          {/* Subject requirements */}
          {course.eligibility?.subjectRequirements?.length > 0 && (
            <div>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#7a6858', marginBottom: 6 }}>Subject Requirements</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {course.eligibility.subjectRequirements.map(req => {
                  const studentMark = student?.marks?.[req.subject]
                  const passed = studentMark !== undefined ? studentMark >= req.minMark : null
                  return (
                    <div key={req.subject} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 10, background: passed === true ? 'rgba(5,150,105,0.05)' : passed === false ? 'rgba(239,68,68,0.05)' : 'rgba(26,23,20,0.03)', border: `1px solid ${passed === true ? 'rgba(5,150,105,0.15)' : passed === false ? 'rgba(239,68,68,0.15)' : '#ece6dc'}` }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: '#1a1714', textTransform: 'capitalize' }}>{req.subject}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 12, color: '#7a6858' }}>Min. {req.minMark}%</span>
                        {studentMark !== undefined && (
                          <span style={{ fontSize: 12, fontWeight: 700, color: passed ? '#059669' : '#ef4444' }}>
                            {passed ? '✓' : '✗'} {studentMark}%
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {!student && (
            <p style={{ fontSize: 13, color: '#9e9089', marginTop: 8 }}>Log in with your index number to check eligibility.</p>
          )}
        </div>

        {/* ── Apply / Applied CTA ── */}
        <div style={{ position: 'fixed', bottom: 24, left: 0, right: 0, padding: '0 16px', zIndex: 50 }}>
          {applied ? (
            <button
              onClick={() => navigate(`/applications/${viewAppId}`)}
              style={{ width: '100%', maxWidth: 600, margin: '0 auto', display: 'block', padding: '14px 24px', borderRadius: 16, fontSize: '0.92rem', fontWeight: 700, background: 'rgba(5,150,105,0.12)', color: '#059669', border: '1.5px solid rgba(5,150,105,0.3)', cursor: 'pointer', fontFamily: 'inherit', backdropFilter: 'blur(10px)' }}>
              ✓ Applied — View Application
            </button>
          ) : adm?.closed ? (
            <button disabled
              style={{ width: '100%', maxWidth: 600, margin: '0 auto', display: 'block', padding: '14px 24px', borderRadius: 16, fontSize: '0.92rem', fontWeight: 700, background: 'rgba(26,23,20,0.06)', color: '#9e9089', border: '1px solid #e8e3dc', cursor: 'not-allowed', fontFamily: 'inherit' }}>
              Admissions Closed
            </button>
          ) : (
            <button
              onClick={() => navigate(`/apply/${course.id}/step1`)}
              style={{ width: '100%', maxWidth: 600, margin: '0 auto', display: 'block', padding: '14px 24px', borderRadius: 16, fontSize: '0.92rem', fontWeight: 700, background: accent, color: '#fff', border: 'none', cursor: 'pointer', fontFamily: 'inherit', boxShadow: `0 6px 24px ${accent}55` }}>
              Apply Now →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
