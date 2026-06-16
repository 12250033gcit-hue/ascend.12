import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApplications } from '../hooks/useAuth'

export default function ApplicationSuccess() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getApplicationById } = useApplications()
  const app = getApplicationById(id)


  return (
    <div className="page-container flex flex-col items-center justify-center min-h-[80vh] text-center">
      {/* Success circle */}
      <div id="success-icon" className="w-28 h-28 rounded-full flex items-center justify-center mb-6" style={{ background: 'rgba(5,150,105,0.2)', border: '3px solid rgba(52,211,153,0.5)', boxShadow: '0 0 60px rgba(52,211,153,0.2)' }}>
        <svg className="w-14 h-14 text-green-400" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <div id="success-content" className="max-w-sm w-full">
        <h1 className="text-3xl font-black text-[#1a1714] mb-2">Application Submitted!</h1>
        {app && (
          <p className="text-[#5c5349]/70 text-base mb-1">
            {app.courseName || app.scholarshipName}
          </p>
        )}
        <p className="text-[#5c5349] text-sm mb-8">Your application has been received and will be reviewed soon. We'll notify you of any updates.</p>

        {app && (
          <div className="card mb-6 text-left">
            <div className="space-y-2">
              {[
                { label: 'Application ID', value: `#${app.id}` },
                { label: 'Submitted', value: app.submittedAt },
                { label: 'Status', value: app.status },
              ].map(item => (
                <div key={item.label} className="flex justify-between py-2" style={{ borderBottom: '1px solid rgba(26,23,20,0.04)' }}>
                  <span className="text-[#5c5349] text-sm">{item.label}</span>
                  <span className="text-[#1a1714] text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3">
          {/* Primary CTA — goes directly to this application's status */}
          <button
            onClick={() => navigate(id ? `/applications/${id}` : '/applications')}
            style={{
              width: '100%', padding: '16px', borderRadius: 14,
              background: '#1a1714', color: '#fff',
              border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              fontSize: '0.95rem', fontWeight: 700,
              boxShadow: '0 4px 20px rgba(26,23,20,0.18)',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#2d2824'}
            onMouseLeave={e => e.currentTarget.style.background = '#1a1714'}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
              <rect x="9" y="3" width="6" height="4" rx="1"/>
              <path d="M9 12h6m-6 4h4"/>
            </svg>
            Track My Application Status
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>

          <button onClick={() => navigate('/home')} className="btn-secondary btn-full py-4">
            Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}
