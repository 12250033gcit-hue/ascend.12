import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useStore } from '../data/useStore'
import { students, getDaysUntil, getDeadlineColor } from '../data/mockData'

export default function EligibleScholarships() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { scholarships } = useStore()

  const student = useMemo(() =>
    students.find(s => s.indexNumber === user?.indexNumber), [user])

  const eligibleScholarships = useMemo(() => {
    if (!student) return []
    return scholarships.filter(sch =>
      sch.status !== 'closed' &&
      (!sch.minAggregate || student.aggregate >= sch.minAggregate)
    )
  }, [student, scholarships])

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
      <div className="rounded-2xl p-5 mb-5" style={{ background: 'linear-gradient(135deg, rgba(251,191,36,0.15) 0%, rgba(251,191,36,0.05) 100%)', border: '1px solid rgba(251,191,36,0.25)' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(251,191,36,0.2)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="5"/><path d="M12 13v8m-4-4l4 4 4-4"/>
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-black" style={{ color: '#1a1714' }}>Eligible Scholarships</h1>
            <p className="text-sm" style={{ color: '#5c5349' }}>
              {student
                ? <>{eligibleScholarships.length} scholarships you can apply for</>
                : 'Index number not found in BCSEA database'}
            </p>
          </div>
        </div>
        {student && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: 'rgba(251,191,36,0.15)', color: '#b45309' }}>
              {student.stream} Stream
            </span>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: 'rgba(26,23,20,0.06)', color: '#5c5349' }}>
              Aggregate: {student.aggregate}%
            </span>
          </div>
        )}
      </div>

      {!student ? (
        <div className="text-center py-16" style={{ color: '#9e9089' }}>
          <div className="mb-3 flex justify-center"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
          <p className="font-semibold text-[#1a1714]">Index number not found</p>
          <p className="text-sm mt-1">Your index number could not be matched in the BCSEA database.</p>
        </div>
      ) : eligibleScholarships.length === 0 ? (
        <div className="text-center py-16" style={{ color: '#9e9089' }}>
          <div className="mb-3 flex justify-center"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8l7.89 5.26a2 2 0 0 0 2.22 0L21 8M5 19h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z"/></svg></div>
          <p className="font-semibold text-[#1a1714]">No eligible scholarships</p>
          <p className="text-sm mt-1">Your current aggregate doesn't meet any open scholarship requirements.</p>
          <button onClick={() => navigate('/scholarships')} className="mt-4 text-sm font-semibold px-4 py-2 rounded-full" style={{ background: 'rgba(26,23,20,0.06)', color: '#5c5349' }}>
            Browse All Scholarships →
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {eligibleScholarships.map(sch => {
            const days = getDaysUntil(sch.deadline)
            const deadlineColor = getDeadlineColor(days)
            return (
              <button
                key={sch.id}
                onClick={() => navigate('/scholarships')}
                className="w-full text-left rounded-2xl p-4 transition-all duration-150"
                style={{ background: '#ffffff', border: '1px solid #e8e3dc', boxShadow: '0 1px 6px rgba(26,23,20,0.05)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(26,23,20,0.10)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 6px rgba(26,23,20,0.05)' }}
              >
                <div className="flex items-start gap-3">
                  {/* Logo */}
                  <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center text-xl"
                    style={{ background: 'rgba(26,23,20,0.04)', border: '1px solid #e8e3dc' }}>
                    {sch.logoImg
                      ? <img src={sch.logoImg} alt="" className="w-full h-full object-contain p-1"
                          onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block' }} />
                      : null}
                    <span style={{ display: sch.logoImg ? 'none' : 'block' }}>{sch.logo}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Name + eligible badge */}
                    <div className="flex items-start justify-between gap-2 mb-0.5">
                      <p className="font-bold text-sm leading-snug" style={{ color: '#1a1714' }}>{sch.name}</p>
                      <span className="flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(52,211,153,0.12)', color: '#059669', border: '1px solid rgba(52,211,153,0.3)' }}>
                        Eligible
                      </span>
                    </div>

                    {/* Provider */}
                    <p className="text-xs mb-2" style={{ color: '#9e9089' }}>{sch.provider}</p>

                    {/* Tags */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs px-2.5 py-1 rounded-full" style={{ background: 'rgba(26,23,20,0.05)', color: '#5c5349' }}>
                        {sch.amount}
                      </span>
                      {sch.minAggregate
                        ? <span className="text-xs px-2.5 py-1 rounded-full" style={{ background: 'rgba(26,23,20,0.05)', color: '#9e9089' }}>
                            Min: {sch.minAggregate}%
                          </span>
                        : <span className="text-xs px-2.5 py-1 rounded-full" style={{ background: 'rgba(124,58,237,0.08)', color: '#7c3aed' }}>
                            No academic min
                          </span>
                      }
                      {days >= 0 && (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                          style={{ background: `${deadlineColor}15`, color: deadlineColor }}>
                          {days === 0 ? 'Due today' : `${days}d left`}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
