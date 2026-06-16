import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useStore } from '../data/useStore'
import { useFavourites } from '../hooks/useFavourites'
import { students, getAdmissionStatus } from '../data/mockData'
import { checkEligibility } from '../utils/eligibility'

const COLLEGE_LOGOS = {
  sherubtse: '/assets/sherubtse.png',
  gcbs:      '/assets/gcbs.png',
  gcit:      '/assets/gcit.png',
  cst:       '/assets/cst.png',
  jnec:      '/assets/jnec.png',
  cnr:       '/assets/cnr.png',
  pce:       '/assets/pce.png',
  sce:       '/assets/sce.png',
}

const CATEGORY_COLORS = {
  'Engineering':       { bg: 'rgba(14,165,233,0.10)',  color: '#0ea5e9' },
  'Natural Sciences':  { bg: 'rgba(5,150,105,0.10)',   color: '#059669' },
  'Business':          { bg: 'rgba(180,140,60,0.12)',  color: '#aa8453' },
  'Education':         { bg: 'rgba(124,58,237,0.10)',  color: '#7c3aed' },
  'ICT':               { bg: 'rgba(14,165,233,0.10)',  color: '#0ea5e9' },
  'Arts & Humanities': { bg: 'rgba(236,72,153,0.10)', color: '#ec4899' },
}

// Which subjects signal strength for each category
const CATEGORY_SUBJECT_AFFINITY = {
  'Engineering':      ['mathematics', 'physics'],
  'ICT':              ['mathematics', 'physics'],
  'Natural Sciences': ['biology', 'chemistry', 'physics'],
  'Business':         ['mathematics', 'english'],
  'Education':        ['english', 'dzongkha'],
  'Arts & Humanities':['english', 'dzongkha'],
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : ''
}

// ─── Recommendation engine ────────────────────────────────────────────────────
function scoreAndReason(student, course) {
  const elig = course.eligibility || {}
  let score = 0
  const marks = student.marks || {}

  // 1. Aggregate margin above minimum — capped at 30pts so it doesn't dominate
  const minAgg = elig.minAggregate || 0
  const aggMargin = Math.min(student.aggregate - minAgg, 30)
  score += aggMargin * 1.5

  // 2. Subject requirement alignment — how well student meets specific requirements
  const subjectReqs = elig.subjectRequirements || []
  let bestSubjectReason = null
  let bestSubjectMargin = 0
  for (const req of subjectReqs) {
    const mark = marks[req.subject]
    if (mark == null) continue
    const margin = mark - req.minMark
    score += margin * 2
    if (margin > bestSubjectMargin) {
      bestSubjectMargin = margin
      bestSubjectReason = `${capitalize(req.subject)} ${mark}%`
    }
  }

  // 3. Category–subject affinity bonus — reward natural talent alignment
  //    e.g. student with 85% maths gets a big bonus for Engineering even if not in requirements
  const affinitySubjects = CATEGORY_SUBJECT_AFFINITY[course.category] || []
  let affinityBonus = 0
  let topAffinitySubject = null
  let topAffinityMark = 0
  for (const subj of affinitySubjects) {
    const mark = marks[subj]
    if (mark == null) continue
    const bonus = (mark - 50) * 1.2  // bonus for marks above 50
    if (bonus > 0) {
      affinityBonus += bonus
      if (mark > topAffinityMark) { topAffinityMark = mark; topAffinitySubject = subj }
    }
  }
  score += affinityBonus

  // 4. Stream fit
  const streams = elig.streams || []
  let streamReason = null
  if (streams[0] === student.stream) {
    score += 20
    streamReason = `ideal for ${student.stream} stream`
  } else if (streams.includes(student.stream)) {
    score += 6
  }

  // Build a single best reason
  let reason = ''
  if (bestSubjectReason && bestSubjectMargin >= 20) {
    reason = `Your ${bestSubjectReason} is a strong match for this course's requirements`
  } else if (topAffinitySubject && topAffinityMark >= 70) {
    reason = `Your ${capitalize(topAffinitySubject)} score of ${topAffinityMark}% aligns well with ${course.category}`
  } else if (aggMargin >= 15) {
    reason = `Your aggregate of ${student.aggregate}% is well above the ${minAgg}% minimum`
  } else if (streamReason) {
    reason = `This course is ${streamReason} and you meet all requirements`
  } else {
    reason = `You meet all entry requirements for this course`
  }

  return { score, reason }
}

// Tier based on absolute aggregate margin — not relative to other scores
function getTier(student, course) {
  const minAgg = course.eligibility?.minAggregate || 0
  const margin = student.aggregate - minAgg
  if (margin >= 18) return { label: 'Strong Fit',  color: '#059669', bg: 'rgba(5,150,105,0.12)'  }
  if (margin >= 8)  return { label: 'Good Fit',    color: '#0ea5e9', bg: 'rgba(14,165,233,0.12)' }
  return                   { label: 'Borderline',  color: '#d97706', bg: 'rgba(217,119,6,0.12)'  }
}

// Style for the top-3 rank cards
const RANK_STYLES = [
  { accent: '#f59e0b', accentBg: 'rgba(245,158,11,0.08)', rankColor: '#b45309', rankBg: 'rgba(245,158,11,0.12)', label: 'Best Match' },
  { accent: '#94a3b8', accentBg: 'rgba(148,163,184,0.06)', rankColor: '#475569', rankBg: 'rgba(148,163,184,0.12)', label: 'Strong Fit' },
  { accent: '#f97316', accentBg: 'rgba(249,115,22,0.06)', rankColor: '#c2410c', rankBg: 'rgba(249,115,22,0.10)', label: 'Good Match' },
]

// ─── Component ────────────────────────────────────────────────────────────────
function HeartBtn({ courseId, isFav, toggle }) {
  return (
    <button
      onClick={e => { e.stopPropagation(); toggle(courseId) }}
      style={{ flexShrink: 0, width: 32, height: 32, borderRadius: '50%', background: isFav ? 'rgba(239,68,68,0.1)' : 'rgba(26,23,20,0.05)', border: isFav ? '1px solid rgba(239,68,68,0.25)' : '1px solid #e8e3dc', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.15s' }}
      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.12)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill={isFav ? '#ef4444' : 'none'} stroke={isFav ? '#ef4444' : '#9e9089'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
    </button>
  )
}

export default function EligibleCourses() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { courses, colleges } = useStore()
  const { isFav, toggle } = useFavourites()
  const [filter, setFilter] = useState('All')

  const student = useMemo(() =>
    students.find(s => s.indexNumber === user?.indexNumber), [user])

  const eligibleCourses = useMemo(() => {
    if (!student) return []
    const validCollegeIds = new Set(colleges.map(c => c.id))
    return courses
      .filter(c => validCollegeIds.has(c.collegeId))
      .filter(c => checkEligibility(student, c).eligible)
  }, [student, courses, colleges])

  const scored = useMemo(() => {
    const list = eligibleCourses.map(c => {
      const { score, reason } = scoreAndReason(student, c)
      return { ...c, _score: score, _reason: reason, _tier: getTier(student, c) }
    })
    list.sort((a, b) => b._score - a._score)
    return list
  }, [eligibleCourses, student])

  const categories = useMemo(() => {
    return ['All', ...new Set(eligibleCourses.map(c => c.category).filter(Boolean))]
  }, [eligibleCourses])

  const filtered = filter === 'All' ? scored : scored.filter(c => c.category === filter)

  const topPicks = scored.slice(0, 3)
  const getCollegeName = (id) => colleges.find(c => c.id === id)?.name || id

  // Student's top 2 subjects for display
  const topSubjects = useMemo(() => {
    if (!student?.marks) return []
    return Object.entries(student.marks).sort((a, b) => b[1] - a[1]).slice(0, 2)
  }, [student])

  return (
    <div className="page-container">
      {/* Fixed back button */}
      <button
        onClick={() => navigate('/home')}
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
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Home
      </button>

      {/* Header */}
      <div className="rounded-2xl p-5 mb-5" style={{ background: 'linear-gradient(135deg, rgba(52,211,153,0.15) 0%, rgba(52,211,153,0.05) 100%)', border: '1px solid rgba(52,211,153,0.25)' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(52,211,153,0.2)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-black" style={{ color: '#1a1714' }}>Eligible Courses</h1>
            <p className="text-sm" style={{ color: '#5c5349' }}>
              {student ? <>{eligibleCourses.length} courses · ranked by your academic profile</> : 'Index number not found'}
            </p>
          </div>
        </div>
        {student && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: 'rgba(52,211,153,0.15)', color: '#059669' }}>
              {student.stream} Stream
            </span>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: 'rgba(26,23,20,0.06)', color: '#5c5349' }}>
              Aggregate: {student.aggregate}%
            </span>
            {topSubjects.map(([subj, mark]) => (
              <span key={subj} className="text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: 'rgba(14,165,233,0.08)', color: '#0369a1' }}>
                Top: {capitalize(subj)} {mark}%
              </span>
            ))}
          </div>
        )}
      </div>

      {!student ? (
        <div className="text-center py-16" style={{ color: '#9e9089' }}>
          <div className="mb-3 flex justify-center"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
          <p className="font-semibold text-[#1a1714]">Index number not found</p>
          <p className="text-sm mt-1">Your index number could not be matched in the BCSEA database.</p>
        </div>
      ) : (
        <>
          {/* ── Top 3 picks ── */}
          {topPicks.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-base font-black" style={{ color: '#1a1714' }}>⭐ Top Picks for You</span>
                <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background: 'rgba(251,191,36,0.15)', color: '#b45309' }}>AI-ranked</span>
              </div>

              <div className="space-y-3">
                {topPicks.map((course, idx) => {
                  const rs = RANK_STYLES[idx]
                  const logo = COLLEGE_LOGOS[course.collegeId]
                  const catStyle = CATEGORY_COLORS[course.category] || { bg: 'rgba(26,23,20,0.06)', color: '#5c5349' }
                  return (
                    <button
                      key={course.id}
                      onClick={() => navigate(`/courses/${course.id}`)}
                      className="w-full text-left rounded-2xl p-4 transition-all duration-150"
                      style={{ background: '#ffffff', border: `1.5px solid ${rs.accent}40`, boxShadow: '0 1px 6px rgba(26,23,20,0.05)' }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(26,23,20,0.10)' }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 6px rgba(26,23,20,0.05)' }}
                    >
                      {/* Rank row */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-black px-2.5 py-1 rounded-full flex items-center gap-1.5"
                          style={{ background: rs.rankBg, color: rs.rankColor }}>
                          #{idx + 1}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                            style={{ background: rs.accentBg, color: rs.rankColor }}>
                            {rs.label}
                          </span>
                          <HeartBtn courseId={course.id} isFav={isFav(course.id)} toggle={toggle} />
                        </div>
                      </div>

                      {/* College + logo + course name */}
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center"
                          style={{ background: 'rgba(26,23,20,0.04)', border: '1px solid #e8e3dc' }}>
                          {logo
                            ? <img src={logo} alt="" className="w-full h-full object-contain p-1" />
                            : <span className="text-xs font-bold" style={{ color: '#5c5349' }}>{course.collegeId?.slice(0,2).toUpperCase()}</span>
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm leading-snug" style={{ color: '#1a1714' }}>{course.name}</p>
                          <p className="text-xs mt-0.5" style={{ color: '#9e9089' }}>{getCollegeName(course.collegeId)}</p>
                        </div>
                      </div>

                      {/* Reason */}
                      <p className="text-xs leading-relaxed mb-3 px-1" style={{ color: '#5c5349' }}>
                        {course._reason}
                      </p>

                      {/* Tags */}
                      <div className="flex items-center gap-2 flex-wrap">
                        {course.category && (
                          <span className="text-xs font-medium px-2.5 py-1 rounded-full"
                            style={{ background: catStyle.bg, color: catStyle.color }}>
                            {course.category}
                          </span>
                        )}
                        {course.duration && (
                          <span className="text-xs px-2.5 py-1 rounded-full"
                            style={{ background: 'rgba(26,23,20,0.05)', color: '#9e9089' }}>
                            {course.duration}
                          </span>
                        )}
                        {course.fee && (
                          <span className="text-xs" style={{ color: '#9e9089' }}>· {course.fee}</span>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* ── Divider ── */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px" style={{ background: '#e8e3dc' }} />
            <span className="text-xs font-semibold" style={{ color: '#bab3a8' }}>All Eligible Courses</span>
            <div className="flex-1 h-px" style={{ background: '#e8e3dc' }} />
          </div>

          {/* ── Category filters ── */}
          {categories.length > 2 && (
            <div className="flex gap-2 overflow-x-auto pb-2 mb-4" style={{ scrollbarWidth: 'none' }}>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className="flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full transition-all"
                  style={{
                    background: filter === cat ? '#1a1714' : 'rgba(26,23,20,0.06)',
                    color: filter === cat ? '#f7f4ef' : '#5c5349',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* ── Course list ── */}
          {filtered.length === 0 ? (
            <div className="text-center py-16" style={{ color: '#9e9089' }}>
              <p className="text-4xl mb-3">📭</p>
              <p className="font-semibold text-[#1a1714]">No courses in this category</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map(course => {
                const catStyle = CATEGORY_COLORS[course.category] || { bg: 'rgba(26,23,20,0.06)', color: '#5c5349' }
                const logo = COLLEGE_LOGOS[course.collegeId]
                const collegeObj = colleges.find(c => c.id === course.collegeId)
                const adm = getAdmissionStatus(collegeObj?.admissionDeadline)
                return (
                  <button
                    key={course.id}
                    onClick={() => navigate(`/courses/${course.id}`)}
                    className="w-full text-left rounded-2xl p-4 transition-all duration-150"
                    style={{ background: '#ffffff', border: `1px solid ${adm?.closed ? 'rgba(158,144,137,0.25)' : '#e8e3dc'}`, boxShadow: '0 1px 6px rgba(26,23,20,0.05)', opacity: adm?.closed ? 0.7 : 1 }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(26,23,20,0.10)' }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 6px rgba(26,23,20,0.05)' }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center"
                        style={{ background: 'rgba(26,23,20,0.05)', border: '1px solid #e8e3dc' }}>
                        {logo
                          ? <img src={logo} alt="" className="w-full h-full object-contain p-1" />
                          : <span className="text-base font-bold" style={{ color: '#5c5349' }}>{course.collegeId?.slice(0,2).toUpperCase()}</span>
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-0.5">
                          <p className="font-bold text-sm leading-snug" style={{ color: '#1a1714' }}>{course.name}</p>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <HeartBtn courseId={course.id} isFav={isFav(course.id)} toggle={toggle} />
                          {adm?.closed
                            ? <span className="flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full"
                                style={{ background: adm.bg, color: adm.color, border: `1px solid ${adm.border}` }}>
                                🔒 Closed
                              </span>
                            : <span className="flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full"
                                style={{ background: course._tier.bg, color: course._tier.color, border: `1px solid ${course._tier.color}30` }}>
                                {course._tier.label}
                              </span>
                          }
                          </div>
                        </div>
                        <p className="text-xs mb-1.5" style={{ color: '#9e9089' }}>{getCollegeName(course.collegeId)}</p>
                        <p className="text-xs mb-2 leading-relaxed" style={{ color: '#5c5349' }}>{course._reason}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          {course.category && (
                            <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                              style={{ background: catStyle.bg, color: catStyle.color }}>
                              {course.category}
                            </span>
                          )}
                          {course.duration && <span className="text-xs" style={{ color: '#9e9089' }}>{course.duration}</span>}
                          {adm && !adm.closed && (
                            <span className="text-xs font-semibold" style={{ color: adm.color }}>
                              · {adm.days <= 14 ? `${adm.label} to apply` : `Open · ${collegeObj?.admissionDeadline}`}
                            </span>
                          )}
                          {adm?.closed && (
                            <span className="text-xs" style={{ color: '#9e9089' }}>· Closed {collegeObj?.admissionDeadline}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
