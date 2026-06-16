import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth, useApplications } from '../hooks/useAuth'
import { useStore } from '../data/useStore'
import { getMeritRank, getMeritList, getAppsRaw, acceptMeritOffer, declineMeritOffer } from '../data/meritStore'

const STATUS_STYLE = {
  Submitted:     { bg: 'rgba(245,158,11,0.15)',  color: '#fbbf24', border: 'rgba(245,158,11,0.3)' },
  'Under Review':{ bg: 'rgba(14,165,233,0.15)',  color: '#38bdf8', border: 'rgba(14,165,233,0.3)' },
  Approved:      { bg: 'rgba(5,150,105,0.15)',   color: '#34d399', border: 'rgba(52,211,153,0.3)' },
  Rejected:      { bg: 'rgba(220,38,38,0.15)',   color: '#f87171', border: 'rgba(248,113,113,0.3)' },
}

// Resolve courseId whether stored as string (new) or object (legacy v21 bug)
const resolveCourseId = (app) =>
  app.courseId && typeof app.courseId === 'object' ? app.courseId.courseId : app.courseId

// Resolve display fields — fall back to legacy nested object if top-level is missing
const resolveFields = (app) => {
  const legacy = app.courseId && typeof app.courseId === 'object' ? app.courseId : null
  return {
    courseId:    resolveCourseId(app),
    courseName:  app.courseName  || app.scholarshipName  || legacy?.courseName  || legacy?.scholarshipName,
    institution: app.college     || app.provider         || legacy?.college     || legacy?.provider,
    appType:     app.type        || legacy?.type,
  }
}

function MeritBadge({ app, courseId, seats }) {
  const [rank, setRank]   = useState(null)
  const [total, setTotal] = useState(0)
  const [liveApp, setLiveApp] = useState(app)

  useEffect(() => {
    const compute = () => {
      setRank(getMeritRank(app.id, courseId))
      setTotal(getMeritList(courseId).length)
      const raw = JSON.parse(localStorage.getItem('ascend_applications') || '[]')
      const found = raw.find(a => a.id === app.id)
      if (found) setLiveApp(found)
    }
    compute()
    window.addEventListener('ascend-applications-update', compute)
    window.addEventListener('focus', compute)
    return () => {
      window.removeEventListener('ascend-applications-update', compute)
      window.removeEventListener('focus', compute)
    }
  }, [app.id, courseId])

  if (rank === null) return null

  // ── Results declared: show final outcome ──
  if (liveApp.meritResultDeclared) {
    const result = liveApp.meritResult
    const cfg = {
      selected:     { bg: 'rgba(5,150,105,0.08)',   border: 'rgba(5,150,105,0.25)',   color: '#34d399', label: 'You have been Selected!',    sub: 'Congratulations! Please accept or decline your offer below.' },
      waitlisted:   { bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.25)',  color: '#f59e0b', label: 'On the Waitlist',      sub: 'You may be offered a seat if a selected applicant declines. We will notify you.' },
      not_selected: { bg: 'rgba(220,38,38,0.07)',   border: 'rgba(220,38,38,0.2)',    color: '#f87171', label: 'Not Selected this Cycle',      sub: 'Unfortunately you were not selected. You may apply again in the next cycle.' },
    }[result] || { bg: 'rgba(26,23,20,0.04)', border: 'rgba(26,23,20,0.1)', color: '#9e9089', label: 'Results available', sub: '' }

    return (
      <div className="mt-3 rounded-xl p-3 space-y-2" style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold" style={{ color: cfg.color }}>{cfg.label}</p>
            <p className="text-xs mt-0.5" style={{ color: '#9e9089' }}>Merit Rank #{liveApp.meritRank} · {seats} seats</p>
          </div>
          {liveApp.aggregate && (
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(26,23,20,0.05)', color: '#9e9089' }}>
              {liveApp.aggregate}%
            </span>
          )}
        </div>
        <p className="text-xs" style={{ color: '#5c5349' }}>{cfg.sub}</p>

        {result === 'selected' && liveApp.meritStatus === 'pending' && (
          <div className="flex gap-2 pt-1">
            <button onClick={e => { e.stopPropagation(); acceptMeritOffer(app.id) }}
              className="flex-1 py-2 rounded-xl text-xs font-bold"
              style={{ background: 'rgba(5,150,105,0.2)', color: '#34d399', border: '1px solid rgba(5,150,105,0.3)' }}>
              Accept Offer
            </button>
            <button onClick={e => { e.stopPropagation(); declineMeritOffer(app.id) }}
              className="flex-1 py-2 rounded-xl text-xs font-bold"
              style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
              Decline
            </button>
          </div>
        )}
        {liveApp.meritStatus === 'accepted' && <p className="text-xs font-semibold text-green-400">Seat secured — offer accepted!</p>}
        {liveApp.meritStatus === 'declined' && <p className="text-xs font-semibold text-red-400">You declined this offer.</p>}
      </div>
    )
  }

  // ── Results not yet declared: show live rank ──
  const inMerit = rank <= seats
  return (
    <div className="mt-3 rounded-xl p-3 space-y-2"
      style={{
        background: inMerit ? 'rgba(5,150,105,0.08)' : 'rgba(245,158,11,0.06)',
        border: inMerit ? '1px solid rgba(5,150,105,0.2)' : '1px solid rgba(245,158,11,0.2)',
      }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-base font-black" style={{ color: inMerit ? '#34d399' : '#fbbf24' }}>#{rank}</span>
          <div>
            <p className="text-xs font-semibold" style={{ color: inMerit ? '#34d399' : '#fbbf24' }}>
              {inMerit ? 'In Merit Zone' : 'Outside Merit Zone'}
            </p>
            <p className="text-xs" style={{ color: '#9e9089' }}>Rank {rank} of {total} · {seats} seats · Results pending</p>
          </div>
        </div>
        {app.aggregate && (
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(26,23,20,0.05)', color: '#9e9089' }}>
            {app.aggregate}%
          </span>
        )}
      </div>
      <p className="text-xs" style={{ color: '#9e9089' }}>
        {inMerit ? 'Your rank updates live. Official results will be declared after the portal closes.' : 'Your rank updates in real-time if someone above you declines.'}
      </p>
    </div>
  )
}

function TestCenterBadge({ app }) {
  if (!app.testCenterPrefs?.length) return null
  return (
    <div className="mt-3 rounded-xl p-3"
      style={{
        background: app.testCenter ? 'rgba(5,150,105,0.07)' : 'rgba(170,132,83,0.07)',
        border: app.testCenter ? '1px solid rgba(5,150,105,0.18)' : '1px solid rgba(170,132,83,0.22)',
      }}>
      {app.testCenter ? (
        <>
          <p className="text-xs font-semibold mb-1" style={{ color: '#059669' }}>Test Center Allocated</p>
          <p className="text-sm font-bold" style={{ color: '#1a1714' }}>{app.testCenter}</p>
          <p className="text-xs mt-1" style={{ color: '#9e9089' }}>Check your email for exam details and timing.</p>
        </>
      ) : (
        <>
          <p className="text-xs font-semibold mb-2" style={{ color: '#92400e' }}>Test Center — Pending Allocation</p>
          <div className="flex gap-1.5 flex-wrap">
            {app.testCenterPrefs.map((c, i) => (
              <span key={c} className="text-xs px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(170,132,83,0.12)', color: '#78543a', fontWeight: 500 }}>
                {i + 1}. {c}
              </span>
            ))}
          </div>
          <p className="text-xs mt-1.5" style={{ color: '#b0a89e' }}>You'll be notified once your center is allocated.</p>
        </>
      )}
    </div>
  )
}

function ApplicationsInfographic({ apps }) {
  if (apps.length === 0) return null

  const total      = apps.length
  const submitted  = apps.filter(a => a.status === 'Submitted').length
  const reviewing  = apps.filter(a => a.status === 'Under Review').length
  const approved   = apps.filter(a => a.status === 'Approved').length
  const rejected   = apps.filter(a => a.status === 'Rejected').length
  const colleges   = apps.filter(a => (a.type || (a.courseId && typeof a.courseId === 'object' ? a.courseId.type : null)) === 'course').length
  const scholarships = total - colleges

  const cards = [
    { label: 'Total',        value: total,      accent: '#aa8453', bg: '#faf8f5', border: '#e8e3dc' },
    { label: 'Pending',      value: submitted + reviewing, accent: '#d97706', bg: '#fffbf5', border: '#fde8c0' },
    { label: 'Approved',     value: approved,   accent: '#059669', bg: '#f4fdf9', border: '#bbf7d0' },
    { label: 'Rejected',     value: rejected,   accent: '#dc2626', bg: '#fff5f5', border: '#fecaca' },
  ]

  return (
    <div style={{ marginBottom: 20 }}>
      {/* Stat cards row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 14 }}>
        {cards.map(c => (
          <div key={c.label} style={{
            background: c.bg,
            border: `2px solid ${c.border}`,
            borderRadius: 16,
            padding: '18px 16px',
            borderBottom: `4px solid ${c.border}`,
          }}>
            <p style={{ fontSize: '2rem', fontWeight: 900, color: c.accent, lineHeight: 1, marginBottom: 6 }}>{c.value}</p>
            <p style={{ fontSize: '0.75rem', color: '#7a6a5a', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{c.label}</p>
          </div>
        ))}
      </div>

      {/* Segmented bar */}
      <div style={{ display: 'flex', height: 7, borderRadius: 99, overflow: 'hidden', background: '#ede9e3', gap: 2 }}>
        {submitted > 0  && <div style={{ flex: submitted,  background: '#f59e0b' }} />}
        {reviewing > 0  && <div style={{ flex: reviewing,  background: '#38bdf8' }} />}
        {approved  > 0  && <div style={{ flex: approved,   background: '#34d399' }} />}
        {rejected  > 0  && <div style={{ flex: rejected,   background: '#f87171' }} />}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 14, marginTop: 9, flexWrap: 'wrap' }}>
        {[
          { label: 'Submitted',    color: '#f59e0b', count: submitted  },
          { label: 'Under Review', color: '#38bdf8', count: reviewing  },
          { label: 'Approved',     color: '#34d399', count: approved   },
          { label: 'Rejected',     color: '#f87171', count: rejected   },
        ].filter(s => s.count > 0).map(s => (
          <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: s.color, flexShrink: 0 }} />
            <span style={{ fontSize: '0.74rem', color: '#7a6a5a', fontWeight: 600 }}>{s.label} ({s.count})</span>
          </div>
        ))}
        <div style={{ marginLeft: 'auto', fontSize: '0.74rem', color: '#b0a89e', fontWeight: 500 }}>
          {colleges > 0 && `${colleges} college`}{colleges > 0 && scholarships > 0 && ' · '}{scholarships > 0 && `${scholarships} scholarship`}
        </div>
      </div>
    </div>
  )
}

export default function Applications() {
  const { user } = useAuth()
  const { applications } = useApplications(user?.indexNumber)
  const { courses } = useStore()
  const navigate = useNavigate()

  const [liveApps, setLiveApps] = useState(getAppsRaw)
  useEffect(() => {
    const refresh = () => setLiveApps(getAppsRaw())
    window.addEventListener('ascend-applications-update', refresh)
    const onStorage = (e) => { if (e.key === 'ascend_applications') refresh() }
    window.addEventListener('storage', onStorage)
    const onVisible = () => { if (!document.hidden) refresh() }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('ascend-applications-update', refresh)
      window.removeEventListener('storage', onStorage)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  const enrichedApps = applications.map(app => {
    const live = liveApps.find(a => a.id === app.id)
    return live ? { ...app, ...live } : app
  })

  return (
    <div className="page-container">
      <div className="mb-6">
        <h1 className="section-title text-2xl">My Applications</h1>
        <p className="section-subtitle">{enrichedApps.length} application{enrichedApps.length !== 1 ? 's' : ''} submitted</p>
      </div>

      <ApplicationsInfographic apps={enrichedApps} />

      {enrichedApps.length === 0 ? (
        <div className="text-center py-16" style={{ color: '#9e9089' }}>
          <div className="mb-3 flex justify-center">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
              <rect x="9" y="3" width="6" height="4" rx="1"/>
              <path d="M9 12h6m-6 4h4"/>
            </svg>
          </div>
          <p className="font-semibold text-[#1a1714]">No applications yet</p>
          <p className="text-sm mt-1">Applications you submit will appear here.</p>
          <button onClick={() => navigate('/courses')} className="btn-primary mt-4">Browse Courses</button>
        </div>
      ) : (
        <div className="space-y-4">
          {enrichedApps.map(app => {
            const { courseId, courseName, institution, appType } = resolveFields(app)
            const st = STATUS_STYLE[app.status] || STATUS_STYLE['Submitted']
            const course = courses.find(c => c.id === courseId)
            const isSherubtse = course?.collegeId === 'sherubtse'
            return (
              <div key={app.id} onClick={() => navigate(`/applications/${app.id}`)}
                className="card cursor-pointer transition-all hover:shadow-md">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0 pr-2">
                    <p className="font-bold text-[#1a1714] truncate">{courseName || 'Application'}</p>
                    <p className="text-[#5c5349] text-sm mt-0.5">{institution}</p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0"
                    style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
                    {app.status}
                  </span>
                </div>
                <p className="text-xs text-[#9e9089]">Submitted {app.submittedAt}</p>
                {isSherubtse && appType === 'course' && (
                  <MeritBadge app={app} courseId={courseId} seats={course?.seats || 30} />
                )}
                <TestCenterBadge app={app} />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
