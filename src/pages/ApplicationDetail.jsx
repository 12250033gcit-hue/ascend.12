import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth, useApplications } from '../hooks/useAuth'
import { useStore } from '../data/useStore'
import { getMeritRank, getMeritList, getAppsRaw, acceptMeritOffer, declineMeritOffer } from '../data/meritStore'

const STATUS_INFO = {
  Submitted:     { color: '#fbbf24', bg: 'rgba(245,158,11,0.15)',  icon: 'upload', note: 'Your application has been received and is pending review.' },
  'Under Review':{ color: '#38bdf8', bg: 'rgba(14,165,233,0.15)',  icon: 'search', note: 'The admissions team is currently reviewing your application.' },
  Approved:      { color: '#34d399', bg: 'rgba(5,150,105,0.15)',   icon: 'party', note: 'Congratulations! Your application has been approved.' },
  Rejected:      { color: '#f87171', bg: 'rgba(220,38,38,0.15)',   icon: 'xcircle', note: 'Unfortunately your application was not successful this time.' },
}

// Map app.status → which timeline step is reached (0-indexed)
const STATUS_STEP = {
  'Submitted':     0,
  'Under Review':  2,
  'Approved':      3,
  'Rejected':      3,
}
const STEPS = ['Application Submitted', 'Documents Verified', 'Under Review', 'Decision Made']

// Resolve courseId from legacy format (object) or new format (string)
const resolveCourseId = (app) =>
  app.courseId && typeof app.courseId === 'object' ? app.courseId.courseId : app.courseId

// Resolve display fields — fall back to legacy nested object if top-level is missing
const resolveFields = (app) => {
  const legacy = app.courseId && typeof app.courseId === 'object' ? app.courseId : null
  return {
    courseId:    resolveCourseId(app),
    courseName:  app.courseName  || app.scholarshipName  || legacy?.courseName  || legacy?.scholarshipName,
    institution: app.college     || app.provider         || legacy?.college     || legacy?.provider || '—',
    appType:     app.type        || legacy?.type,
  }
}

function MeritBadge({ app, courseId, seats }) {
  const [rank, setRank] = useState(null)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    const compute = () => {
      setRank(getMeritRank(app.id, courseId))
      setTotal(getMeritList(courseId).length)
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
  const inMerit = rank <= seats

  return (
    <div className="card mb-4 space-y-2"
      style={{
        background: inMerit ? 'rgba(5,150,105,0.06)' : 'rgba(245,158,11,0.04)',
        border: inMerit ? '1px solid rgba(5,150,105,0.2)' : '1px solid rgba(245,158,11,0.2)',
      }}>
      <h2 className="text-[#1a1714] font-bold mb-3">Merit Ranking</h2>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl font-black" style={{ color: inMerit ? '#34d399' : '#fbbf24' }}>#{rank}</span>
          <div>
            <p className="font-semibold text-sm" style={{ color: inMerit ? '#34d399' : '#fbbf24' }}>
              {inMerit ? 'In Merit Zone' : 'Outside Merit Zone'}
            </p>
            <p className="text-xs text-[#9e9089]">Rank {rank} of {total} applicants · {seats} seats available</p>
          </div>
        </div>
        {app.aggregate && (
          <div className="text-right">
            <p className="text-xs text-[#9e9089]">Your aggregate</p>
            <p className="font-bold text-[#1a1714]">{app.aggregate}%</p>
          </div>
        )}
      </div>

      {inMerit && app.meritStatus === 'pending' && (
        <div className="rounded-xl p-3 mt-2" style={{ background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.2)' }}>
          <p className="text-xs text-[#5c5349] mb-3">You are within the merit zone. Accept to secure your seat, or decline to pass it to the next applicant.</p>
          <div className="flex gap-2">
            <button onClick={() => acceptMeritOffer(app.id)}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold"
              style={{ background: 'rgba(5,150,105,0.25)', color: '#34d399', border: '1px solid rgba(5,150,105,0.4)' }}>
              Accept Offer
            </button>
            <button onClick={() => declineMeritOffer(app.id)}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold"
              style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.25)' }}>
              ✗ Decline
            </button>
          </div>
        </div>
      )}
      {app.meritStatus === 'accepted' && <p className="text-sm font-semibold text-green-400 mt-2">Seat secured — offer accepted!</p>}
      {app.meritStatus === 'declined' && <p className="text-sm font-semibold text-red-400 mt-2">You declined this offer.</p>}
      {!inMerit && <p className="text-xs text-[#9e9089] mt-1">Your rank updates automatically if someone above you declines their offer.</p>}
    </div>
  )
}

export default function ApplicationDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { getApplicationById, withdrawApplication } = useApplications(user?.indexNumber)
  const [confirmWithdraw, setConfirmWithdraw] = useState(false)
  const { courses } = useStore()

  // Live subscription — re-read from localStorage when admin updates status
  const [liveApp, setLiveApp] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ascend_applications') || '[]').find(a => a.id === id) || null } catch { return null }
  })
  useEffect(() => {
    const refresh = () => {
      try {
        const apps = JSON.parse(localStorage.getItem('ascend_applications') || '[]')
        setLiveApp(apps.find(a => a.id === id) || null)
      } catch {}
    }
    // Same-tab updates (e.g. merit accept/decline)
    window.addEventListener('ascend-applications-update', refresh)
    // Cross-tab updates: fires in THIS tab when another tab writes to localStorage
    const onStorage = (e) => { if (e.key === 'ascend_applications') refresh() }
    window.addEventListener('storage', onStorage)
    // Tab visibility: fires when user switches back to this tab
    const onVisible = () => { if (!document.hidden) refresh() }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('ascend-applications-update', refresh)
      window.removeEventListener('storage', onStorage)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [id])

  const app = liveApp || getApplicationById(id)

  if (!app) return (
    <div className="page-container text-center py-20">
      <div className="mb-4 flex justify-center"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 15s1.5-2 4-2 4 2 4 2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg></div>
      <p className="text-[#5c5349]">Application not found</p>
      <button onClick={() => navigate('/applications')} className="btn-primary mt-4">Back</button>
    </div>
  )

  const { courseId, courseName, institution, appType } = resolveFields(app)
  const isScholarship = appType === 'scholarship'
  const canWithdraw   = isScholarship && ['Submitted', 'Under Review'].includes(app.status)

  const handleWithdraw = () => {
    withdrawApplication(app.id)
    navigate('/scholarships')
  }
  const course = courses.find(c => c.id === courseId)
  const isSherubtse = course?.collegeId === 'sherubtse'

  const st = STATUS_INFO[app.status] || STATUS_INFO['Submitted']
  const stepIdx = STATUS_STEP[app.status] ?? 0

  return (
    <div className="page-container">
      <button onClick={() => navigate('/applications')} className="flex items-center gap-2 text-[#5c5349] hover:text-[#5c5349] text-sm mb-6 transition-colors">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        All Applications
      </button>

      {/* Status banner */}
      <div className="rounded-2xl p-6 mb-5 text-center" style={{ background: st.bg, border: `1px solid ${st.color}30` }}>
        <div className="mb-2 flex justify-center">
          {st.icon === 'upload'  && <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={st.color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>}
          {st.icon === 'search'  && <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={st.color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>}
          {st.icon === 'party'   && <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={st.color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>}
          {st.icon === 'xcircle' && <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={st.color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>}
        </div>
        <div className="text-2xl font-black" style={{ color: st.color }}>{app.status}</div>
        <p className="text-[#5c5349] text-sm mt-2">{st.note}</p>
      </div>

      {/* Merit badge for Sherubtse */}
      {isSherubtse && appType === 'course' && (
        <MeritBadge app={app} courseId={courseId} seats={course?.seats || 30} />
      )}

      {/* Application details */}
      <div className="card mb-4">
        <h2 className="text-[#1a1714] font-bold mb-4">Application Details</h2>


        {[
          { label: 'Programme / Scholarship', value: courseName },
          { label: 'Institution',             value: institution },
          { label: 'Submitted On',            value: app.submittedAt },
          { label: 'Application ID',          value: `#${app.id}` },
        ].map(item => (
          <div key={item.label} className="flex justify-between py-3" style={{ borderBottom: '1px solid rgba(26,23,20,0.04)' }}>
            <span className="text-[#5c5349] text-sm">{item.label}</span>
            <span className="text-[#1a1714] text-sm font-medium text-right max-w-[55%]">{item.value}</span>
          </div>
        ))}
      </div>

      {/* Withdraw — scholarship only, only when still active */}
      {canWithdraw && (
        <div className="card mb-4" style={{ border: '1px solid rgba(220,38,38,0.15)', background: 'rgba(220,38,38,0.03)' }}>
          <h2 className="text-[#1a1714] font-bold mb-1">Withdraw Application</h2>
          <p className="text-[#5c5349] text-sm mb-4">Withdrawing will permanently remove this application. You can re-apply if the scholarship is still open.</p>
          {!confirmWithdraw ? (
            <button
              onClick={() => setConfirmWithdraw(true)}
              className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ background: 'rgba(220,38,38,0.08)', color: '#dc2626', border: '1px solid rgba(220,38,38,0.25)' }}
            >
              Withdraw Application
            </button>
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-center" style={{ color: '#dc2626' }}>Are you sure? This cannot be undone.</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfirmWithdraw(false)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                  style={{ background: 'rgba(26,23,20,0.06)', color: '#5c5349', border: '1px solid #e8e3dc' }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleWithdraw}
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold"
                  style={{ background: '#dc2626', color: '#fff', border: 'none' }}
                >
                  Yes, Withdraw
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Progress timeline */}
      <div className="card mb-6">
        <h2 className="text-[#1a1714] font-bold mb-4">Application Progress</h2>
        <div className="space-y-0">
          {STEPS.map((step, i) => {
            const done = i <= stepIdx
            return (
              <div key={step} className={`timeline-step ${done ? 'done' : ''}`}>
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold"
                  style={{
                    background: done ? 'rgba(5,150,105,0.3)' : 'rgba(26,23,20,0.04)',
                    border: done ? '2px solid #34d399' : '2px solid #e8e3dc',
                    color: done ? '#34d399' : 'rgba(255,255,255,0.25)',
                  }}
                >
                  {done ? '✓' : i + 1}
                </div>
                <div className="flex-1 pt-1.5">
                  <p className={`text-sm font-medium`} style={{ color: done ? '#059669' : '#9e9089' }}>{step}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
