import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useApplications } from '../hooks/useAuth'
import { students, getDaysUntil, getDeadlineColor } from '../data/mockData'
import { useStore } from '../data/useStore'
import { checkEligibility } from '../utils/eligibility'

export default function Home() {
  const { courses, scholarships, colleges } = useStore()
  const { user } = useAuth()
  const { applications } = useApplications()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setTimeout(() => setLoading(false), 400)
  }, [])

  const student = useMemo(() =>
    user?.indexNumber ? students.find(s => s.indexNumber === user.indexNumber) ?? null : null,
    [user]
  )

  const eligibleCount = useMemo(() => {
    if (!student) return 0
    const validCollegeIds = new Set(colleges.map(c => c.id))
    return courses
      .filter(c => validCollegeIds.has(c.collegeId))
      .filter(c => checkEligibility(student, c).eligible).length
  }, [student, courses, colleges])

  const eligibleScholarshipCount = useMemo(() => {
    if (!student) return 0
    return scholarships.filter(sch =>
      sch.status !== 'closed' &&
      (!sch.minAggregate || student.aggregate >= sch.minAggregate)
    ).length
  }, [student, scholarships])

  const upcomingDeadlines = scholarships
    .map(s => ({ ...s, days: getDaysUntil(s.deadline) }))
    .filter(s => s.days >= 0 && s.days <= 45)
    .sort((a, b) => a.days - b.days)
    .slice(0, 3)

  const upcomingCollegeDeadlines = colleges
    .map(c => ({ ...c, days: getDaysUntil(c.admissionDeadline) }))
    .filter(c => c.admissionDeadline && c.days >= 0 && c.days <= 45)
    .sort((a, b) => a.days - b.days)

  const ganttScholarships = scholarships
    .map(s => ({ ...s, days: getDaysUntil(s.deadline) }))
    .filter(s => s.status !== 'closed' && s.days >= 0)
    .sort((a, b) => a.days - b.days)

  const ganttColleges = colleges
    .map(c => ({ ...c, days: getDaysUntil(c.admissionDeadline) }))
    .filter(c => c.admissionDeadline && c.days >= 0)
    .sort((a, b) => a.days - b.days)

  const recentApps = applications.slice(0, 3)

  if (loading) return (
    <div className="page-container">
      <div className="space-y-4">
        {[1,2,3].map(i => <div key={i} className="skeleton h-24 rounded-2xl" />)}
      </div>
    </div>
  )

  return (
    <div className="page-container">
      {/* Welcome banner */}
      <div className="rounded-2xl p-6 mb-6 relative overflow-hidden"
        style={{ background: 'linear-gradient(120deg, #e8f4f0 0%, #c9e8df 100%)', border: '1px solid #b2ddd0' }}>
        <div className="relative">
          <p className="text-sm font-medium mb-1" style={{ color: '#2d6e58' }}>Welcome back</p>
          <h1 className="text-2xl font-black" style={{ color: '#0d3d2c' }}>{user?.name || 'Student'}</h1>
          {student ? (
            <p className="text-sm mt-1" style={{ color: '#3d8a6e' }}>{student.stream} Stream · {student.college}</p>
          ) : (
            <p className="text-amber-400/80 text-sm mt-1">Index number not found in BCSEA database</p>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {[
          { label: 'Eligible Courses', value: student ? eligibleCount : '—', color: '#34d399', action: () => navigate('/eligible-courses') },
          { label: 'Eligible Scholarships', value: student ? eligibleScholarshipCount : '—', color: '#fbbf24', action: () => navigate('/eligible-scholarships') },
        ].map(s => (
          <div
            key={s.label}
            className="stat-card"
            onClick={s.action || undefined}
            style={s.action ? { cursor: 'pointer' } : {}}
          >
            <div className="text-2xl font-black" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-[#5c5349] leading-tight">{s.label}</div>
            {s.action && <div className="text-xs mt-1" style={{ color: '#9e9089' }}>Tap to view →</div>}
          </div>
        ))}
      </div>

      {/* Academic Summary */}
      {student && (
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title text-lg mb-0">Academic Summary</h2>
            <button onClick={() => navigate('/profile')} className="text-xs text-[#5c5349] hover:text-[#5c5349] transition-colors">View More →</button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {['english', 'dzongkha', 'mathematics'].map(key => {
              const mark = student.marks[key]
              if (mark === undefined) return null
              return (
                <div key={key} className="flex items-center justify-between p-2 rounded-xl" style={{ background: 'rgba(26,23,20,0.04)', border: '1px solid rgba(26,23,20,0.04)' }}>
                  <span className="text-[#5c5349] text-sm capitalize">{key}</span>
                  <span className={`text-sm font-bold ${mark >= 60 ? 'text-green-400' : mark >= 45 ? 'text-amber-400' : 'text-red-400'}`}>{mark}%</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Deadline Gantt Chart ── */}
      {(ganttScholarships.length > 0 || ganttColleges.length > 0) && (() => {
        const SCALE = 20
        const allItems = [
          ...ganttScholarships.map(s => ({ ...s, _type: 'scholarship' })),
          ...ganttColleges.map(c => ({ ...c, _type: 'college' })),
        ]
        const hasAnySoon = allItems.some(x => x.days <= SCALE)

        const urgencyTheme = (days) => {
          if (days === 0)   return { color: '#b91c1c', bg: 'rgba(220,38,38,0.08)', border: '#fca5a5', label: 'Today!',        dot: '#ef4444' }
          if (days <= 7)    return { color: '#b91c1c', bg: 'rgba(220,38,38,0.07)', border: '#fca5a5', label: `${days}d left`, dot: '#ef4444' }
          if (days <= 14)   return { color: '#92400e', bg: 'rgba(217,119,6,0.07)', border: '#fcd34d', label: `${days}d left`, dot: '#f59e0b' }
          if (days <= SCALE)return { color: '#065f46', bg: 'rgba(5,150,105,0.07)', border: '#6ee7b7', label: `${days}d left`, dot: '#10b981' }
          return                   { color: '#3730a3', bg: 'rgba(99,102,241,0.07)',border: '#a5b4fc', label: 'Open',           dot: '#818cf8' }
        }

        const DeadlineRow = ({ item, onClick }) => {
          const isCollege = item._type === 'college'
          const { color, bg, border, label, dot } = urgencyTheme(item.days)
          const name = isCollege
            ? (item.shortName || item.name)
            : item.name
          const deadline = isCollege ? item.admissionDeadline : item.deadline
          const logo = isCollege ? `/assets/${item.id}.png` : item.logoImg || null

          return (
            <div onClick={onClick}
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', background: '#fff', borderRadius: 14, border: '1px solid #ece6dc', cursor: 'pointer', transition: 'all 0.15s', marginBottom: 8, boxShadow: '0 1px 3px rgba(26,23,20,0.04)' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = border; e.currentTarget.style.background = bg }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#ece6dc'; e.currentTarget.style.background = '#fff' }}
            >
              {/* Urgency dot */}
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: dot, flexShrink: 0 }} />

              {/* Logo */}
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(26,23,20,0.04)', border: '1px solid #e8e3dc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, padding: 4 }}>
                {logo
                  ? <img src={logo} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={e => { e.target.style.display = 'none' }} />
                  : <span style={{ fontSize: 16 }}>🎓</span>
                }
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#1a1714', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</p>
                <p style={{ fontSize: 11, color: '#9e9089' }}>Closes {deadline}</p>
              </div>

              {/* Badge */}
              <div style={{ flexShrink: 0, background: bg, border: `1px solid ${border}`, borderRadius: 99, padding: '4px 10px' }}>
                <span style={{ fontSize: 11, fontWeight: 700, color }}>{label}</span>
              </div>

              {/* Arrow */}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d="M9 18l6-6-6-6"/>
              </svg>
            </div>
          )
        }

        const collegeItems = allItems.filter(i => i._type === 'college').sort((a, b) => a.days - b.days)
        const scholarshipItems = allItems.filter(i => i._type === 'scholarship').sort((a, b) => a.days - b.days)

        const DeadlineSection = ({ items, label, icon, onViewAll, onClick }) => items.length === 0 ? null : (
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#5c5349', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{icon} {label}</p>
              <button onClick={onViewAll} style={{ fontSize: 11, fontWeight: 600, color: '#aa8453', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>See all →</button>
            </div>
            {items.map((item, idx) => (
              <DeadlineRow key={item.id + idx} item={item} onClick={onClick} />
            ))}
          </div>
        )

        return (
          <div className="card mb-6">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
              <div>
                <h2 className="section-title text-lg mb-0">Upcoming Deadlines</h2>
                <p style={{ fontSize: 12, color: '#9e9089', marginTop: 3 }}>Sorted by urgency — tap to apply</p>
              </div>
              {hasAnySoon && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.18)', borderRadius: 99, padding: '5px 11px', flexShrink: 0 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ef4444' }} />
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#b91c1c' }}>Act now</span>
                </div>
              )}
            </div>

            <DeadlineSection items={collegeItems} label="College Admissions" icon="🏛" onViewAll={() => navigate('/courses')} onClick={() => navigate('/courses')} />
            <DeadlineSection items={scholarshipItems} label="Scholarships" icon="🎓" onViewAll={() => navigate('/scholarships')} onClick={() => navigate('/scholarships')} />
          </div>
        )
      })()}

      {/* Recent Applications */}
      {recentApps.length > 0 && (
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title text-lg mb-0">Recent Applications</h2>
            <button onClick={() => navigate('/applications')} className="text-xs text-[#5c5349]">View All →</button>
          </div>
          {recentApps.map(app => (
            <div key={app.id} onClick={() => navigate(`/applications/${app.id}`)}
              className="flex items-center gap-3 p-3 rounded-xl mb-2 cursor-pointer transition-colors hover:bg-black/5"
              style={{ border: '1px solid rgba(26,23,20,0.06)' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: app.status === 'Approved' ? '#34d399' : app.status === 'Rejected' ? '#f87171' : '#fbbf24', flexShrink: 0 }} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1a1714] truncate">{app.courseName || app.programName}</p>
                <p className="text-xs text-[#9e9089]">{app.status}</p>
              </div>
              <svg className="w-4 h-4 text-[#9e9089] flexShrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          ))}
        </div>
      )}

      {/* Upcoming Deadlines */}
    </div>
  )
}
