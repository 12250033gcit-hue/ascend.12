import { useNavigate } from 'react-router-dom'
import { useStore } from '../data/useStore'
import { useFavourites } from '../hooks/useFavourites'
import { getAdmissionStatus } from '../data/mockData'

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

export default function Favourites() {
  const navigate = useNavigate()
  const { courses, colleges } = useStore()
  const { favIds, isFav, toggle } = useFavourites()

  const favCourses = courses.filter(c => favIds.includes(c.id))

  return (
    <div className="page-container">
      <div className="mb-6">
        <h1 className="section-title text-2xl">My Favourites</h1>
        <p className="section-subtitle">
          {favCourses.length > 0
            ? `${favCourses.length} course${favCourses.length !== 1 ? 's' : ''} saved — apply when admissions open`
            : 'Save courses you\'re interested in here'}
        </p>
      </div>

      {favCourses.length === 0 ? (
        <div className="text-center py-20" style={{ color: '#9e9089' }}>
          <div style={{ marginBottom: 16, display:"flex", justifyContent:"center" }}><svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#dab8a0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg></div>
          <p className="font-semibold text-lg mb-2" style={{ color: '#1a1714' }}>No saved courses yet</p>
          <p className="text-sm mb-6" style={{ color: '#9e9089' }}>
            Tap the heart icon on any eligible course to save it here.
          </p>
          <button
            onClick={() => navigate('/eligible-courses')}
            className="btn-primary px-6 py-3"
          >
            Browse Eligible Courses →
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {favCourses.map(course => {
            const college = colleges.find(c => c.id === course.collegeId)
            const adm = getAdmissionStatus(college?.admissionDeadline)
            const logo = LOGOS[course.collegeId]
            const isClosed = adm?.closed

            return (
              <div
                key={course.id}
                style={{
                  background: '#fff',
                  border: '1px solid #ece6dc',
                  borderRadius: 20,
                  overflow: 'hidden',
                  opacity: isClosed ? 0.75 : 1,
                  boxShadow: '0 1px 8px rgba(26,23,20,0.06)',
                }}
              >
                {/* Coloured top strip */}
                <div style={{ height: 5, background: isClosed ? '#e8e3dc' : `linear-gradient(90deg, ${college?.color || '#aa8453'}, ${college?.color || '#aa8453'}88)` }} />

                <div style={{ padding: '16px 18px' }}>
                  {/* Top row */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 10, background: 'rgba(26,23,20,0.04)', border: '1px solid #e8e3dc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, padding: 5 }}>
                        {logo
                          ? <img src={logo} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                          : <span style={{ fontWeight: 800, fontSize: 13, color: '#5c5349' }}>{course.collegeId?.slice(0,2).toUpperCase()}</span>
                        }
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h3 style={{ fontWeight: 700, fontSize: 14, color: '#1a1714', lineHeight: 1.3, marginBottom: 2 }}>{course.name}</h3>
                        <p style={{ fontSize: 12, color: '#9e9089' }}>{college?.shortName || college?.name}</p>
                      </div>
                    </div>

                    {/* Heart button */}
                    <button
                      onClick={() => toggle(course.id)}
                      style={{ flexShrink: 0, width: 34, height: 34, borderRadius: '50%', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.12)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                      title="Remove from saved"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="#ef4444" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                      </svg>
                    </button>
                  </div>

                  {/* Info chips */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                    {course.duration && (
                      <span style={{ fontSize: 11, color: '#9e9089', background: 'rgba(26,23,20,0.05)', borderRadius: 20, padding: '2px 10px' }}>
                        {course.duration}
                      </span>
                    )}
                    {course.category && (
                      <span style={{ fontSize: 11, fontWeight: 600, color: college?.color || '#aa8453', background: `${college?.color || '#aa8453'}15`, borderRadius: 20, padding: '2px 10px', border: `1px solid ${college?.color || '#aa8453'}28` }}>
                        {course.category}
                      </span>
                    )}
                    {adm && (
                      <span style={{ fontSize: 11, fontWeight: 700, color: adm.color, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: adm.color, display: 'inline-block' }} />
                        {isClosed ? `Closed · ${college?.admissionDeadline}` : adm.days <= 14 ? `${adm.label} to apply` : `Open · ${college?.admissionDeadline}`}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => navigate(`/courses/${course.id}`)}
                      style={{ flex: 1, padding: '9px', borderRadius: 12, fontSize: 13, fontWeight: 600, background: 'rgba(26,23,20,0.05)', color: '#1a1714', border: '1px solid #e8e3dc', cursor: 'pointer' }}
                    >
                      View Details
                    </button>
                    {!isClosed && (
                      <button
                        onClick={() => navigate(`/courses/${course.id}`)}
                        className="btn-primary"
                        style={{ flex: 1, padding: '9px', borderRadius: 12, fontSize: 13, fontWeight: 600 }}
                      >
                        Apply Now →
                      </button>
                    )}
                    {isClosed && (
                      <div style={{ flex: 1, padding: '9px', borderRadius: 12, fontSize: 12, fontWeight: 500, background: 'rgba(26,23,20,0.03)', color: '#9e9089', border: '1px solid #e8e3dc', textAlign: 'center' }}>
                        Admissions Closed
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
