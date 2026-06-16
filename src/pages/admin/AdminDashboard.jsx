import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockBCSEADatabase } from '../../data/mockData'
import { useStore } from '../../data/useStore'
import { updateCourse } from '../../data/store'
import { getTCConfig, setTCConfig, getTCEnrollment, DEFAULT_CAPACITY } from '../../data/tcStore'

const MOCK_GCIT_APPLICATIONS = []

const SC = {
  Submitted:     { bg: 'rgba(245,158,11,0.1)',  text: '#92400E', border: 'rgba(245,158,11,0.3)' },
  'Under Review':{ bg: 'rgba(14,165,233,0.1)',  text: '#0369A1', border: 'rgba(14,165,233,0.25)' },
  Approved:      { bg: 'rgba(16,185,129,0.1)',  text: '#065F46', border: 'rgba(16,185,129,0.25)' },
  Rejected:      { bg: 'rgba(239,68,68,0.1)',   text: '#991B1B', border: 'rgba(239,68,68,0.25)'  },
}
const ACCENT = '#8B6914'
const S = {
  page:    { minHeight: '100vh', background: '#F5F0E8', fontFamily: "'Poppins', system-ui, sans-serif", display: 'flex' },
  sidebar: { width: '240px', minHeight: '100vh', background: '#FFFFFF', borderRight: '1px solid rgba(139,105,20,0.15)', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, zIndex: 100, boxShadow: '2px 0 16px rgba(0,0,0,0.06)' },
  main:    { marginLeft: '240px', flex: 1, padding: '24px', minHeight: '100vh' },
  card:    { background: '#FFFFFF', border: '1px solid rgba(139,105,20,0.1)', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  th:      { padding: '10px 14px', color: '#6B5D4F', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'left', borderBottom: '1px solid rgba(139,105,20,0.1)' },
  td:      { padding: '12px 14px', color: '#1C1209', fontSize: '0.82rem', borderBottom: '1px solid rgba(0,0,0,0.05)' },
  input:   { width: '100%', padding: '10px 12px', background: '#FFFFFF', border: '1px solid rgba(139,105,20,0.25)', borderRadius: '8px', color: '#1C1209', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' },
  btn:     (bg = ACCENT) => ({ padding: '8px 16px', background: bg, border: 'none', borderRadius: '8px', color: 'white', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', fontFamily: 'inherit' }),
}

// Resolve courseId whether stored as string (new) or object (legacy v21 bug)
const resolveCourseId = (app) =>
  app.courseId && typeof app.courseId === 'object' ? app.courseId.courseId : app.courseId

// ── Portal / Results helpers (Sherubtse merit) ──
const portalKey   = (cid) => `ascend_portal_${cid}`
const declaredKey = (cid) => `ascend_results_declared_${cid}`
const getPortalStatus    = (cid) => localStorage.getItem(portalKey(cid)) || 'open'
const isResultsDeclared  = (cid) => localStorage.getItem(declaredKey(cid)) === 'true'
const togglePortalStatus = (cid) => {
  const next = getPortalStatus(cid) === 'open' ? 'closed' : 'open'
  localStorage.setItem(portalKey(cid), next)
  window.dispatchEvent(new CustomEvent('ascend-store-update'))
}

function AllocateButton({ app, availableCenters }) {
  const [open, setOpen]   = useState(false)
  const [selected, setSelected] = useState(app.testCenterPrefs?.[0] || '')
  const [saved, setSaved] = useState(false)

  const confirm = () => {
    if (!selected) return
    const all = JSON.parse(localStorage.getItem('ascend_applications') || '[]')
    const updated = all.map(a => a.id === app.id ? { ...a, testCenter: selected, testCenterStatus: 'allocated' } : a)
    localStorage.setItem('ascend_applications', JSON.stringify(updated))
    window.dispatchEvent(new CustomEvent('ascend-applications-update'))
    setSaved(true)
    setTimeout(() => { setOpen(false); setSaved(false) }, 1200)
  }

  if (saved) return <span style={{ fontSize: '0.75rem', color: '#065F46' }}>Allocated</span>
  if (app.testCenter) return <span style={{ fontSize: '0.75rem', color: '#065F46' }}>{app.testCenter}</span>

  if (!open) return (
    <button onClick={() => setOpen(true)}
      style={{ fontSize: '0.75rem', padding: '6px 14px', borderRadius: '8px', background: 'rgba(139,105,20,0.15)', color: '#8B6914', border: '1px solid rgba(139,105,20,0.25)', cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit' }}>
      Allocate
    </button>
  )

  return (
    <div style={{ minWidth: '200px' }}>
      <p style={{ color: '#6B5D4F', fontSize: '0.72rem', marginBottom: '6px', fontWeight: 600 }}>Select center:</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '8px' }}>
        {availableCenters.map(c => {
          const prefRank = (app.testCenterPrefs || []).indexOf(c)
          return (
            <button key={c} onClick={() => setSelected(c)}
              style={{ padding: '5px 10px', borderRadius: '6px', border: selected === c ? '1px solid #8B6914' : '1px solid rgba(148,163,184,0.15)', background: selected === c ? 'rgba(139,105,20,0.15)' : 'transparent', color: selected === c ? '#8B6914' : '#94a3b8', fontSize: '0.75rem', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: '6px' }}>
              {prefRank !== -1 && <span style={{ background: 'rgba(139,105,20,0.2)', color: '#8B6914', borderRadius: '4px', padding: '0 4px', fontSize: '0.65rem', fontWeight: 700 }}>Pref {prefRank+1}</span>}
              {c}
            </button>
          )
        })}
      </div>
      <div style={{ display: 'flex', gap: '6px' }}>
        <button onClick={() => setOpen(false)} style={{ flex: 1, padding: '5px', borderRadius: '6px', background: 'transparent', border: '1px solid rgba(148,163,184,0.15)', color: '#64748b', fontSize: '0.75rem', cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
        <button onClick={confirm} style={{ flex: 1, padding: '5px', borderRadius: '6px', background: selected ? 'rgba(139,105,20,0.2)' : 'rgba(148,163,184,0.08)', color: selected ? '#8B6914' : '#475569', fontSize: '0.75rem', cursor: 'pointer', fontFamily: 'inherit' }}>Confirm</button>
      </div>
    </div>
  )
}


function NavIcon({ id }) {
  const paths = {
    chart:   'M3 3v18h18M7 17V9m4 8V5m4 12v-4',
    users:   'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 2a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm4 4v-1a2 2 0 0 0-2-2h-1',
    book:    'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
    pin:     'M12 2C8.686 2 6 4.686 6 8c0 4.5 6 12 6 12s6-7.5 6-12c0-3.314-2.686-6-6-6zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4z',
    trophy:  'M6 9H4.5a2.5 2.5 0 0 1 0-5H6m12 0h1.5a2.5 2.5 0 0 1 0 5H18M8 4h8v8a4 4 0 0 1-8 0V4zm4 12v4m-3 0h6',
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[id] || ''} />
    </svg>
  )
}

function StatIcon({ id, color }) {
  const paths = {
    users:   'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    clock:   'M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
    check:   'M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3',
    xcircle: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  }
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[id] || ''} />
    </svg>
  )
}

export default function AdminDashboard() {
  const navigate  = useNavigate()
  const [admin, setAdmin]               = useState(null)
  const [tab, setTab]                   = useState('dashboard')
  // Load only real student applications from localStorage (purge any legacy mock seeds)
  const [applications, setApplications] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('ascend_applications') || '[]')
      // Remove old seeded mock apps (IDs like app-001, app-002 …)
      const cleaned = stored.filter(a => !a.id.match(/^app-\d+$/))
      if (cleaned.length !== stored.length) {
        localStorage.setItem('ascend_applications', JSON.stringify(cleaned))
      }
      // Return only GCIT-related real apps
      // Will be reloaded properly once admin state is known
      return cleaned.map(app => ({
        id: app.id,
        indexNumber: app.indexNumber,
        courseId: app.courseId && typeof app.courseId === 'object' ? app.courseId.courseId : app.courseId,
        status: app.status || 'Submitted',
        appliedAt: app.submittedAt || app.appliedAt || '2026-06-13',
        testCenterPrefs: app.testCenterPrefs,
        testCenter: app.testCenter,
        testCenterStatus: app.testCenterStatus,
      }))
    } catch { return [] }
  })
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [editCourse, setEditCourse]     = useState(null)
  const [editForm, setEditForm]         = useState({})
  const [statusFilter, setStatusFilter] = useState('all')
  const [saveMsg, setSaveMsg]           = useState('')

  const [tcConfig, setTcConfigState] = useState([])
  const [tcSaveMsg, setTcSaveMsg] = useState('')
  const [editingCapacity, setEditingCapacity] = useState(null) // centerName being edited
  const [portalTick, setPortalTick] = useState(0) // forces re-render on portal toggle
  const [declareConfirm, setDeclareConfirm] = useState(null) // courseId pending confirm

  const { courses } = useStore()
  const collegeCourses = courses.filter(c => c.collegeId === admin?.college)

  useEffect(() => {
    const a = localStorage.getItem('ascend_admin')
    if (!a) { navigate('/admin-login'); return }
    setAdmin(JSON.parse(a))

    // Load real GCIT student applications (no mock data)
    const collegeId = JSON.parse(localStorage.getItem('ascend_admin') || '{}').college || 'gcit'
    const loadGcit = () => {
      const real = JSON.parse(localStorage.getItem('ascend_applications') || '[]')
      return real
        .filter(app => !app.id.match(/^app-\d+$/))  // strip legacy mocks
        .filter(app => {
          const cid = resolveCourseId(app)
          const col = JSON.parse(localStorage.getItem('ascend_admin') || '{}').college || 'gcit'
          return courses.some(x => x.id === cid && x.collegeId === col)
        })
        .map(app => ({
          id: app.id,
          indexNumber: app.indexNumber,
          courseId: resolveCourseId(app),
          status: app.status || 'Submitted',
          appliedAt: app.submittedAt || '2026-06-13',
          testCenterPrefs: app.testCenterPrefs,
          testCenter: app.testCenter,
          testCenterStatus: app.testCenterStatus,
        }))
    }
    setApplications(loadGcit())
  }, [navigate, courses])

  // Listen for updates from student-side merit/TC changes
  useEffect(() => {
    const refresh = () => {
      const real = JSON.parse(localStorage.getItem('ascend_applications') || '[]')
      const realGcit = real
        .filter(app => !app.id.match(/^app-\d+$/))
        .filter(app => {
          const cid = resolveCourseId(app)
          const col = JSON.parse(localStorage.getItem('ascend_admin') || '{}').college || 'gcit'
          return courses.some(x => x.id === cid && x.collegeId === col)
        })
        .map(app => ({
          id: app.id,
          indexNumber: app.indexNumber,
          courseId: resolveCourseId(app),
          status: app.status || 'Submitted',
          appliedAt: app.submittedAt || '2026-06-13',
          testCenterPrefs: app.testCenterPrefs,
          testCenter: app.testCenter,
          testCenterStatus: app.testCenterStatus,
        }))
      setApplications(realGcit)
    }
    window.addEventListener('ascend-applications-update', refresh)
    return () => window.removeEventListener('ascend-applications-update', refresh)
  }, [courses])

  const logout = () => { localStorage.removeItem('ascend_admin'); navigate('/admin-login') }
  const getStudent = idx  => mockBCSEADatabase[idx]
  const getCourse  = id   => courses.find(c => c.id === id)

  // Update status in localStorage first, then re-derive state from it
  const updateStatus = (appId, newStatus) => {
    const all = JSON.parse(localStorage.getItem('ascend_applications') || '[]')
    const updated = all.map(a => a.id === appId ? { ...a, status: newStatus } : a)
    localStorage.setItem('ascend_applications', JSON.stringify(updated))
    window.dispatchEvent(new CustomEvent('ascend-applications-update'))
    setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a))
  }

  const openEditCourse = (c) => {
    setEditCourse(c)
    setEditForm({
      name:         c.name,
      fee:          c.fee,
      duration:     c.duration,
      description:  c.description || '',
      minAggregate: c.eligibility.minAggregate,
      seats:        c.seats,
      ...Object.fromEntries((c.eligibility.subjectRequirements || []).map(s => [`req_${s.subject}`, s.minMark]))
    })
  }

  const saveEditCourse = () => {
    const updated = {
      ...editCourse,
      name:        editForm.name,
      fee:         editForm.fee,
      duration:    editForm.duration,
      description: editForm.description,
      seats:       Number(editForm.seats),
      eligibility: {
        ...editCourse.eligibility,
        minAggregate: Number(editForm.minAggregate),
        subjectRequirements: (editCourse.eligibility.subjectRequirements || []).map(s => ({
          ...s, minMark: Number(editForm[`req_${s.subject}`] ?? s.minMark)
        }))
      }
    }
    updateCourse(updated)
    setSaveMsg('Changes saved — students will see the updates instantly.')
    setTimeout(() => setSaveMsg(''), 3000)
    setEditCourse(null)
  }

  // Load TC config once admin is known
  useEffect(() => {
    if (admin?.college) setTcConfigState(getTCConfig(admin.college))
  }, [admin?.college])

  const saveTcConfig = (next) => {
    setTcConfigState(next)
    setTCConfig(admin.college, next)
    setTcSaveMsg('Changes saved — students see this instantly.')
    setTimeout(() => setTcSaveMsg(''), 3000)
  }

  const toggleCenterEnabled = (name) => {
    const next = tcConfig.map(c => c.name === name ? { ...c, enabled: !c.enabled } : c)
    saveTcConfig(next)
  }

  const updateCapacity = (name, value) => {
    const cap = Math.max(1, parseInt(value) || DEFAULT_CAPACITY)
    const next = tcConfig.map(c => c.name === name ? { ...c, capacity: cap } : c)
    saveTcConfig(next)
    setEditingCapacity(null)
  }

  const handleTogglePortal = (courseId) => {
    togglePortalStatus(courseId)
    setPortalTick(t => t + 1)
  }

  const declareResults = (course) => {
    const courseApps = applications
      .filter(a => a.courseId === course.id)
      .map(a => ({ ...a, _agg: getStudent(a.indexNumber)?.aggregate || 0 }))
      .sort((a, b) => b._agg - a._agg)

    const seats        = course.seats || 30
    const waitlistSize = Math.ceil(seats * 0.25)

    const all     = JSON.parse(localStorage.getItem('ascend_applications') || '[]')
    const updated = all.map(stored => {
      const idx = courseApps.findIndex(a => a.id === stored.id)
      if (idx === -1) return stored
      const meritResult = idx < seats ? 'selected' : idx < seats + waitlistSize ? 'waitlisted' : 'not_selected'
      return {
        ...stored,
        meritResult,
        meritRank: idx + 1,
        meritResultDeclared: true,
        meritStatus: meritResult === 'selected' ? 'pending' : stored.meritStatus,
        status: meritResult === 'selected' ? 'Approved' : meritResult === 'not_selected' ? 'Rejected' : 'Under Review',
      }
    })
    localStorage.setItem('ascend_applications', JSON.stringify(updated))
    localStorage.setItem(declaredKey(course.id), 'true')
    window.dispatchEvent(new CustomEvent('ascend-applications-update'))
    setPortalTick(t => t + 1)
    setDeclareConfirm(null)
  }

  const filteredApps = statusFilter === 'all' ? applications : applications.filter(a => a.status === statusFilter)
  const stats = {
    total:    applications.length,
    pending:  applications.filter(a => a.status === 'Submitted' || a.status === 'Under Review').length,
    approved: applications.filter(a => a.status === 'Approved').length,
    rejected: applications.filter(a => a.status === 'Rejected').length,
  }

  // Apps with test center preferences (for allocation tab)
  const tcApps = applications.filter(a => a.testCenterPrefs?.length)
  const isTestCenterCollege = admin?.college === 'gcit' || admin?.college === 'cst' || admin?.college === 'gcbs'
  const isMeritCollege      = admin?.college === 'sherubtse'
  const TC_CONFIG_KEY = `ascend_tc_config_${admin?.college}`

  const NAV = [
    { id: 'dashboard',   icon: 'chart',    label: 'Dashboard' },
    { id: 'applicants',  icon: 'users',    label: 'Applicants' },
    { id: 'courses',     icon: 'book',     label: 'Courses' },
    ...(isTestCenterCollege ? [{ id: 'testcenters', icon: 'pin',      label: 'Test Centers' }] : []),
    ...(isMeritCollege      ? [{ id: 'merit',       icon: 'trophy',   label: 'Merit Ranking' }] : []),
  ]

  if (!admin) return null

  return (
    <div style={S.page}>
      {/* ── Sidebar ── */}
      <aside style={S.sidebar}>
        <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid rgba(139,105,20,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src={`/assets/${admin.college}.png`} alt={admin.college} style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'white', padding: '4px', objectFit: 'contain' }} />
            <div>
              <div style={{ color: ACCENT, fontWeight: 800, fontSize: '0.82rem' }}>{admin?.name || 'College Admin'}</div>
              <div style={{ color: '#475569', fontSize: '0.65rem' }}>College Portal</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '12px 8px' }}>
          {NAV.map(n => (
            <button key={n.id} onClick={() => setTab(n.id)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', border: 'none', background: tab === n.id ? 'rgba(139,105,20,0.12)' : 'transparent', color: tab === n.id ? ACCENT : '#64748b', fontWeight: tab === n.id ? 700 : 500, fontSize: '0.85rem', cursor: 'pointer', marginBottom: '2px', textAlign: 'left', fontFamily: 'inherit', transition: 'all 0.2s' }}>
              <NavIcon id={n.icon} />{n.label}
              {tab === n.id && <div style={{ marginLeft: 'auto', width: '3px', height: '16px', background: ACCENT, borderRadius: '2px' }}/>}
            </button>
          ))}
        </nav>

        <div style={{ padding: '12px 8px', borderTop: '1px solid rgba(139,105,20,0.1)', borderBottom: '1px solid rgba(139,105,20,0.1)' }}>
          <a href="/superadmin-login" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '8px', color: '#8B6914', fontSize: '0.78rem', textDecoration: 'none', fontWeight: 600 }}>Super Admin →</a>
          <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '8px', color: '#475569', fontSize: '0.78rem', textDecoration: 'none' }}>Student Portal →</a>
        </div>

        <div style={{ padding: '16px' }}>
          <div style={{ color: '#6B5D4F', fontSize: '0.75rem', marginBottom: '4px' }}>{admin.name}</div>
          <div style={{ color: '#475569', fontSize: '0.68rem', marginBottom: '12px' }}>{admin.email}</div>
          <button onClick={logout} style={{ ...S.btn('rgba(239,68,68,0.15)'), color: '#991B1B', border: '1px solid rgba(239,68,68,0.25)', width: '100%' }}>Sign Out</button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main style={S.main}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div>
            <h1 style={{ color: '#1C1209', fontWeight: 800, fontSize: '1.4rem', margin: 0 }}>
              {tab === 'dashboard' ? 'Dashboard Overview' : tab === 'applicants' ? 'Applicants' : tab === 'courses' ? 'Course Management' : tab === 'testcenters' ? 'Test Centers' : 'Merit Ranking'}
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.8rem', margin: '4px 0 0' }}>{admin?.fullName || 'College Portal'}</p>
          </div>
          <div style={{ background: 'rgba(139,105,20,0.1)', border: '1px solid rgba(139,105,20,0.2)', borderRadius: '10px', padding: '8px 14px', color: ACCENT, fontSize: '0.75rem', fontWeight: 700 }}>{admin?.college?.toUpperCase()}</div>
        </div>

        {saveMsg && (
          <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '10px', padding: '10px 16px', color: '#065F46', fontSize: '0.82rem', marginBottom: '16px' }}>{saveMsg}</div>
        )}

        {/* ── DASHBOARD ── */}
        {tab === 'dashboard' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '24px' }}>
              {[
                { label: 'Total Applicants', value: stats.total,    color: ACCENT,    icon: 'users' },
                { label: 'Pending Review',   value: stats.pending,  color: '#92400E', icon: 'clock' },
                { label: 'Approved',         value: stats.approved, color: '#065F46', icon: 'check' },
                { label: 'Rejected',         value: stats.rejected, color: '#991B1B', icon: 'xcircle' },
              ].map(s => (
                <div key={s.label} style={{ ...S.card, textAlign: 'center' }}>
                  <div style={{ marginBottom: '8px', display:'flex', justifyContent:'center' }}><StatIcon id={s.icon} color={s.color} /></div>
                  <div style={{ color: s.color, fontSize: '2rem', fontWeight: 900 }}>{s.value}</div>
                  <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '2px' }}>{s.label}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={S.card}>
                <h3 style={{ color: '#1C1209', fontSize: '0.95rem', fontWeight: 700, margin: '0 0 14px' }}>Recent Applications</h3>
                {applications.slice(0, 4).map(app => {
                  const st  = getStudent(app.indexNumber)
                  const sc  = SC[app.status] || SC['Submitted']
                  return (
                    <div key={app.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid rgba(148,163,184,0.06)' }}>
                      <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'rgba(139,105,20,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: ACCENT, fontWeight: 700, fontSize: '0.9rem', flexShrink: 0 }}>{st?.name?.[0] || '?'}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ color: '#1C1209', fontSize: '0.8rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{st?.name || 'Unknown'}</div>
                        <div style={{ color: '#475569', fontSize: '0.7rem' }}>{getCourse(app.courseId)?.name || app.courseId}</div>
                      </div>
                      <span style={{ background: sc.bg, color: sc.text, border: `1px solid ${sc.border}`, borderRadius: '20px', padding: '2px 8px', fontSize: '0.68rem', fontWeight: 700 }}>{app.status}</span>
                    </div>
                  )
                })}
                <button onClick={() => setTab('applicants')} style={{ marginTop: '12px', background: 'none', border: 'none', color: ACCENT, fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', padding: 0 }}>View all →</button>
              </div>
              <div style={S.card}>
                <h3 style={{ color: '#1C1209', fontSize: '0.95rem', fontWeight: 700, margin: '0 0 14px' }}>GCIT Courses</h3>
                {collegeCourses.map(c => (
                  <div key={c.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(148,163,184,0.06)' }}>
                    <div>
                      <div style={{ color: '#1C1209', fontSize: '0.8rem', fontWeight: 600 }}>{c.name}</div>
                      <div style={{ color: '#475569', fontSize: '0.7rem' }}>Min. {c.eligibility.minAggregate}% · {c.seats} seats</div>
                    </div>
                    <button onClick={() => { openEditCourse(c); setTab('courses') }}
                      style={{ ...S.btn('rgba(139,105,20,0.1)'), color: ACCENT, border: '1px solid rgba(139,105,20,0.2)', fontSize: '0.7rem', padding: '5px 10px' }}>Edit</button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ── APPLICANTS ── */}
        {tab === 'applicants' && (
          <div style={S.card}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
              {['all', 'Submitted', 'Under Review', 'Approved', 'Rejected'].map(f => {
                const count = f === 'all' ? stats.total : applications.filter(a => a.status === f).length
                return (
                  <button key={f} onClick={() => setStatusFilter(f)}
                    style={{ padding: '6px 14px', borderRadius: '20px', border: `1px solid ${statusFilter === f ? ACCENT : 'rgba(148,163,184,0.15)'}`, background: statusFilter === f ? 'rgba(139,105,20,0.15)' : 'transparent', color: statusFilter === f ? ACCENT : '#64748b', fontWeight: 600, fontSize: '0.75rem', cursor: 'pointer', fontFamily: 'inherit' }}>
                    {f === 'all' ? `All (${count})` : `${f} (${count})`}
                  </button>
                )
              })}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>{['Student', 'Index No.', 'Course', 'Stream', 'Aggregate', 'Status', 'Action'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {filteredApps.map(app => {
                  const st = getStudent(app.indexNumber)
                  const sc = SC[app.status] || SC['Submitted']
                  const co = getCourse(app.courseId)
                  return (
                    <tr key={app.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedStudent({ student: st, app, course: co })}>
                      <td style={S.td}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'rgba(139,105,20,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: ACCENT, fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>{st?.name?.[0] || '?'}</div>
                          <span style={{ fontWeight: 600 }}>{st?.name || '—'}</span>
                        </div>
                      </td>
                      <td style={{ ...S.td, color: '#6B5D4F' }}>{app.indexNumber}</td>
                      <td style={{ ...S.td, maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{co?.name || app.courseId}</td>
                      <td style={{ ...S.td, color: '#6B5D4F' }}>{st?.stream || '—'}</td>
                      <td style={{ ...S.td, color: ACCENT, fontWeight: 700 }}>{st?.aggregate ?? '—'}%</td>
                      <td style={S.td}>
                        <span style={{ background: sc.bg, color: sc.text, border: `1px solid ${sc.border}`, borderRadius: '20px', padding: '3px 10px', fontSize: '0.7rem', fontWeight: 700 }}>{app.status}</span>
                      </td>
                      <td style={S.td} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          {app.status !== 'Under Review' && app.status !== 'Approved' && (
                            <button onClick={() => updateStatus(app.id, 'Under Review')}
                              style={{ ...S.btn('rgba(14,165,233,0.12)'), color: '#0369A1', border: '1px solid rgba(14,165,233,0.25)', fontSize: '0.68rem', padding: '4px 8px' }}>Review</button>
                          )}
                          {app.status !== 'Approved' && (
                            <button onClick={() => updateStatus(app.id, 'Approved')}
                              style={{ ...S.btn('rgba(16,185,129,0.15)'), color: '#065F46', border: '1px solid rgba(16,185,129,0.3)', fontSize: '0.68rem', padding: '4px 8px' }}>Approve</button>
                          )}
                          {app.status !== 'Rejected' && (
                            <button onClick={() => updateStatus(app.id, 'Rejected')}
                              style={{ ...S.btn('rgba(239,68,68,0.1)'), color: '#991B1B', border: '1px solid rgba(239,68,68,0.25)', fontSize: '0.68rem', padding: '4px 8px' }}>Reject</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filteredApps.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: '#475569' }}>No applications found</div>}
          </div>
        )}

        {/* ── COURSES ── */}
        {tab === 'courses' && (
          <div style={{ display: 'grid', gap: '16px' }}>
            <div style={{ background: 'rgba(139,105,20,0.06)', border: '1px solid rgba(139,105,20,0.15)', borderRadius: '12px', padding: '12px 16px', color: '#6B5D4F', fontSize: '0.8rem' }}>
              Changes are saved immediately and visible to students. To add or remove courses, contact the Super Admin.
            </div>
            {collegeCourses.map(c => (
              <div key={c.id} style={S.card}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: '#1C1209', fontWeight: 700, fontSize: '1rem', marginBottom: '6px' }}>{c.name}</div>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <span style={{ color: '#6B5D4F', fontSize: '0.78rem' }}>⏱ {c.duration}</span>
                      <span style={{ color: '#6B5D4F', fontSize: '0.78rem' }}>{c.seats} seats</span>
                      <span style={{ color: '#6B5D4F', fontSize: '0.78rem' }}>{c.fee}</span>
                    </div>
                    <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ background: 'rgba(139,105,20,0.1)', color: ACCENT, border: '1px solid rgba(139,105,20,0.2)', borderRadius: '20px', padding: '3px 10px', fontSize: '0.72rem', fontWeight: 700 }}>Min. {c.eligibility.minAggregate}% aggregate</span>
                      {(c.eligibility.subjectRequirements || []).map(r => (
                        <span key={r.subject} style={{ background: 'rgba(148,163,184,0.08)', color: '#6B5D4F', borderRadius: '20px', padding: '3px 10px', fontSize: '0.72rem' }}>{r.subject} ≥ {r.minMark}%</span>
                      ))}
                    </div>
                  </div>
                  <button onClick={() => openEditCourse(c)} style={{ ...S.btn(), flexShrink: 0 }}>Edit Course</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── TEST CENTERS ── */}
        {tab === 'testcenters' && (
          <div style={{ display: 'grid', gap: '20px' }}>
            {tcSaveMsg && (
              <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '10px', padding: '10px 16px', color: '#065F46', fontSize: '0.82rem' }}>{tcSaveMsg}</div>
            )}

            {/* Part 1: Center config with capacity + live enrollment */}
            <div style={S.card}>
              <h3 style={{ color: '#1C1209', fontWeight: 700, fontSize: '1rem', margin: '0 0 4px' }}>Test Center Configuration</h3>
              <p style={{ color: '#64748b', fontSize: '0.8rem', margin: '0 0 18px' }}>
                Enable centers, set seat capacity per center. Students are assigned instantly on submission — first come, first served.
              </p>
              <div style={{ display: 'grid', gap: '10px' }}>
                {tcConfig.map(({ name, capacity, enabled }) => {
                  const enrollment = getTCEnrollment(admin?.college)
                  const filled  = enrollment[name] || 0
                  const slots   = Math.max(0, capacity - filled)
                  const pct     = Math.min(100, capacity > 0 ? Math.round((filled / capacity) * 100) : 0)
                  const isEditing = editingCapacity === name
                  return (
                    <div key={name} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', borderRadius: '12px', border: enabled ? `1px solid rgba(139,105,20,0.25)` : '1px solid rgba(148,163,184,0.1)', background: enabled ? 'rgba(139,105,20,0.05)' : 'rgba(255,255,255,0.02)' }}>
                      {/* Enable toggle */}
                      <button onClick={() => toggleCenterEnabled(name)}
                        style={{ width: '36px', height: '20px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: enabled ? ACCENT : 'rgba(148,163,184,0.2)', position: 'relative', flexShrink: 0, transition: 'background 0.2s' }}>
                        <div style={{ position: 'absolute', top: '2px', left: enabled ? '18px' : '2px', width: '16px', height: '16px', borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
                      </button>

                      {/* Center name */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ color: enabled ? '#f8fafc' : '#64748b', fontWeight: 600, fontSize: '0.88rem' }}>{name}</div>
                        {/* Fill bar */}
                        {enabled && (
                          <div style={{ marginTop: '6px' }}>
                            <div style={{ height: '4px', borderRadius: '2px', background: 'rgba(148,163,184,0.15)', overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: `${pct}%`, borderRadius: '2px', background: pct >= 90 ? '#ef4444' : pct >= 70 ? '#f59e0b' : '#34d399', transition: 'width 0.3s' }} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                              <span style={{ color: '#64748b', fontSize: '0.7rem' }}>{filled} registered</span>
                              <span style={{ color: slots === 0 ? '#ef4444' : '#64748b', fontSize: '0.7rem' }}>{slots} seats left</span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Capacity editor */}
                      {enabled && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                          {isEditing ? (
                            <>
                              <input type="number" min="1" defaultValue={capacity} autoFocus
                                onBlur={e => updateCapacity(name, e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') updateCapacity(name, e.target.value); if (e.key === 'Escape') setEditingCapacity(null) }}
                                style={{ width: '60px', padding: '4px 8px', background: 'rgba(139,105,20,0.06)', border: `1px solid ${ACCENT}`, borderRadius: '6px', color: '#1C1209', fontSize: '0.82rem', outline: 'none', fontFamily: 'inherit', textAlign: 'center' }} />
                              <span style={{ color: '#64748b', fontSize: '0.72rem' }}>seats</span>
                            </>
                          ) : (
                            <button onClick={() => setEditingCapacity(name)}
                              style={{ padding: '4px 12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(148,163,184,0.15)', borderRadius: '6px', color: '#6B5D4F', fontSize: '0.75rem', cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
                              {capacity} seats
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
              <p style={{ color: '#475569', fontSize: '0.72rem', marginTop: '14px' }}>
                {tcConfig.filter(c => c.enabled).length} center{tcConfig.filter(c => c.enabled).length !== 1 ? 's' : ''} enabled · Click seat count to edit capacity
              </p>
            </div>

            {/* Part 2: Applicant list with auto-assigned centers */}
            <div style={S.card}>
              <h3 style={{ color: '#1C1209', fontWeight: 700, fontSize: '1rem', margin: '0 0 4px' }}>Applicant Assignments</h3>
              <p style={{ color: '#64748b', fontSize: '0.8rem', margin: '0 0 16px' }}>
                Centers are auto-assigned at submission based on preferences and availability.
              </p>
              {tcApps.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px', color: '#475569' }}>
                  <div style={{ marginBottom:'8px', display:'flex', justifyContent:'center' }}><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8l7.89 5.26a2 2 0 0 0 2.22 0L21 8M5 19h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z"/></svg></div>
                  <p style={{ fontSize: '0.85rem' }}>No applicants yet.</p>
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>{['Student', 'Course', 'Preferences', 'Assigned Center'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {tcApps.map(app => {
                      const st = getStudent(app.indexNumber)
                      const co = getCourse(app.courseId)
                      const isWaitlisted = app.testCenterStatus === 'waitlisted'
                      return (
                        <tr key={app.id}>
                          <td style={S.td}>
                            <div style={{ fontWeight: 600 }}>{st?.name || '—'}</div>
                            <div style={{ color: '#475569', fontSize: '0.7rem' }}>{app.indexNumber}</div>
                          </td>
                          <td style={{ ...S.td, color: '#6B5D4F', fontSize: '0.78rem' }}>{co?.name || app.courseId}</td>
                          <td style={S.td}>
                            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                              {(app.testCenterPrefs || []).map((c, i) => (
                                <span key={c} style={{ background: app.testCenter === c ? 'rgba(16,185,129,0.15)' : 'rgba(139,105,20,0.08)', color: app.testCenter === c ? '#34d399' : '#64748b', borderRadius: '6px', padding: '2px 8px', fontSize: '0.72rem', fontWeight: 600 }}>{i+1}. {c}</span>
                              ))}
                            </div>
                          </td>
                          <td style={S.td}>
                            {app.testCenter ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(16,185,129,0.12)', color: '#065F46', borderRadius: '8px', padding: '4px 10px', fontSize: '0.78rem', fontWeight: 700 }}>
                                {app.testCenter}
                              </span>
                            ) : isWaitlisted ? (
                              <span style={{ color: '#92400E', fontSize: '0.78rem', fontWeight: 600 }}>⏳ Waitlisted</span>
                            ) : (
                              <span style={{ color: '#475569', fontSize: '0.78rem' }}>—</span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ── MERIT RANKING ── */}
        {tab === 'merit' && (
          <div style={{ display: 'grid', gap: '20px' }}>
            <div style={{ background: 'rgba(139,105,20,0.06)', border: '1px solid rgba(139,105,20,0.15)', borderRadius: '12px', padding: '12px 16px', color: '#6B5D4F', fontSize: '0.8rem' }}>
              Merit-based admission for Sherubtse College. Close the portal when applications are done, then declare results. Students see their final outcome instantly.
            </div>

            {collegeCourses.map(course => {
              const allCourseApps = applications.filter(a => a.courseId === course.id)
              const courseApps = allCourseApps
                .map(a => ({ ...a, _agg: getStudent(a.indexNumber)?.aggregate || 0 }))
                .sort((a, b) => b._agg - a._agg)

              const portalOpen    = getPortalStatus(course.id) === 'open'
              const declared      = isResultsDeclared(course.id)
              const seats         = course.seats || 30
              const waitlistSize  = Math.ceil(seats * 0.25)
              const selectedCount = courseApps.filter(a => a.meritResult === 'selected').length
              const acceptedCount = courseApps.filter(a => a.meritStatus === 'accepted').length

              return (
                <div key={course.id} style={S.card}>
                  {/* Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', gap: '12px', flexWrap: 'wrap' }}>
                    <div>
                      <h3 style={{ color: '#1C1209', fontWeight: 700, fontSize: '1rem', margin: 0 }}>{course.name}</h3>
                      <p style={{ color: '#475569', fontSize: '0.75rem', margin: '4px 0 0' }}>
                        {seats} seats · {waitlistSize} waitlist slots · {courseApps.length} applicants
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      {declared ? (
                        <>
                          <span style={{ background: 'rgba(16,185,129,0.1)', color: '#065F46', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '8px', padding: '5px 12px', fontSize: '0.75rem', fontWeight: 700 }}>
                            Results Declared · {acceptedCount}/{seats} accepted
                          </span>
                        </>
                      ) : (
                        <>
                          {/* Portal toggle */}
                          <button
                            onClick={() => handleTogglePortal(course.id)}
                            style={{ padding: '5px 12px', borderRadius: '8px', border: `1px solid ${portalOpen ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`, background: portalOpen ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: portalOpen ? '#34d399' : '#f87171', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                            {portalOpen ? 'Portal Open — Click to Close' : 'Portal Closed — Click to Reopen'}
                          </button>
                          {/* Declare Results — only when portal closed */}
                          {!portalOpen && (
                            <button
                              onClick={() => setDeclareConfirm(course.id)}
                              style={{ ...S.btn('rgba(234,179,8,0.15)'), color: '#92400E', border: '1px solid rgba(234,179,8,0.3)', padding: '5px 14px' }}>
                              Declare Results
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Confirm declare dialog */}
                  {declareConfirm === course.id && (
                    <div style={{ background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.25)', borderRadius: '12px', padding: '14px 16px', marginBottom: '16px' }}>
                      <p style={{ color: '#92400E', fontWeight: 700, fontSize: '0.85rem', margin: '0 0 6px' }}>Confirm Result Declaration</p>
                      <p style={{ color: '#6B5D4F', fontSize: '0.78rem', margin: '0 0 12px' }}>
                        Top {seats} applicants → <strong style={{ color: '#065F46' }}>Selected</strong> · Next {waitlistSize} → <strong style={{ color: '#92400E' }}>Waitlisted</strong> · Rest → <strong style={{ color: '#991B1B' }}>Not Selected</strong>.<br/>
                        This action cannot be undone and students will see their results immediately.
                      </p>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => setDeclareConfirm(null)} style={{ ...S.btn('rgba(148,163,184,0.1)'), color: '#6B5D4F', flex: 1 }}>Cancel</button>
                        <button onClick={() => declareResults(course)} style={{ ...S.btn('rgba(234,179,8,0.2)'), color: '#92400E', border: '1px solid rgba(234,179,8,0.3)', flex: 1, fontWeight: 800 }}>Yes, Declare Now</button>
                      </div>
                    </div>
                  )}

                  {/* Applicant table */}
                  {courseApps.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '24px', color: '#475569', fontSize: '0.82rem' }}>No applications yet</div>
                  ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>{['Rank', 'Student', 'Index No.', 'Aggregate', declared ? 'Final Result' : 'Projected', 'Offer Status'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
                      </thead>
                      <tbody>
                        {courseApps.map((app, idx) => {
                          const st      = getStudent(app.indexNumber)
                          const inSeat  = idx < seats
                          const inWait  = !inSeat && idx < seats + waitlistSize

                          // Row colour
                          const rowBg = declared
                            ? app.meritResult === 'selected'    ? 'rgba(16,185,129,0.07)'
                            : app.meritResult === 'waitlisted'  ? 'rgba(245,158,11,0.07)'
                            : 'transparent'
                            : inSeat ? 'rgba(234,179,8,0.06)' : 'transparent'

                          // Result badge
                          const resultBadge = declared
                            ? app.meritResult === 'selected'
                              ? <span style={{ color: '#065F46', fontWeight: 700, fontSize: '0.78rem' }}>Selected</span>
                              : app.meritResult === 'waitlisted'
                              ? <span style={{ color: '#92400E', fontWeight: 700, fontSize: '0.78rem' }}>⏳ Waitlisted</span>
                              : <span style={{ color: '#991B1B', fontWeight: 700, fontSize: '0.78rem' }}>Not Selected</span>
                            : inSeat
                            ? <span style={{ color: '#92400E', fontSize: '0.78rem', fontWeight: 600 }}>In seat zone</span>
                            : inWait
                            ? <span style={{ color: '#6B5D4F', fontSize: '0.78rem' }}>Waitlist zone</span>
                            : <span style={{ color: '#475569', fontSize: '0.78rem' }}>Below cutoff</span>

                          const offerBadge = app.meritStatus === 'accepted'
                            ? <span style={{ color: '#065F46', fontSize: '0.75rem' }}>Accepted</span>
                            : app.meritStatus === 'declined'
                            ? <span style={{ color: '#991B1B', fontSize: '0.75rem' }}>Declined</span>
                            : declared && app.meritResult === 'selected'
                            ? <span style={{ color: '#6B5D4F', fontSize: '0.75rem' }}>Awaiting response</span>
                            : <span style={{ color: '#475569', fontSize: '0.75rem' }}>—</span>

                          return (
                            <tr key={app.id} style={{ background: rowBg }}>
                              <td style={S.td}>
                                <span style={{ fontWeight: 800, color: inSeat ? '#fbbf24' : '#475569', fontSize: '0.95rem' }}>#{idx + 1}</span>
                                {inSeat && !declared && <span style={{ marginLeft: '4px', width:'5px', height:'5px', borderRadius:'50%', background:'#92400E', display:'inline-block', verticalAlign:'middle' }} />}
                              </td>
                              <td style={S.td}>
                                <div style={{ fontWeight: 600 }}>{st?.name || app.indexNumber}</div>
                                <div style={{ color: '#475569', fontSize: '0.7rem' }}>{st?.dzongkhag || '—'}</div>
                              </td>
                              <td style={{ ...S.td, color: '#6B5D4F', fontSize: '0.78rem' }}>{app.indexNumber}</td>
                              <td style={{ ...S.td, fontWeight: 700, color: '#1C1209' }}>{app._agg ? `${app._agg}%` : '—'}</td>
                              <td style={S.td}>{resultBadge}</td>
                              <td style={S.td}>{offerBadge}</td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  )}

                  {/* Separator legend */}
                  {!declared && courseApps.length > 0 && (
                    <div style={{ marginTop: '12px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.7rem', color: '#92400E' }}>In seat zone (top {seats})</span>
                      <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Results will be visible to students only after you click Declare Results</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </main>

      {/* ── Student Detail Modal ── */}
      {selectedStudent && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }} onClick={() => setSelectedStudent(null)}>
          <div style={{ background: '#FFFFFF', border: '1px solid rgba(139,105,20,0.2)', borderRadius: '20px', padding: '28px', width: '100%', maxWidth: '500px', maxHeight: '80vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ color: '#1C1209', fontWeight: 800, margin: 0 }}>Student Profile</h2>
              <button onClick={() => setSelectedStudent(null)} style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>
            {selectedStudent.student ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
                  <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(139,105,20,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 900, color: ACCENT }}>{selectedStudent.student.name[0]}</div>
                  <div>
                    <div style={{ color: '#1C1209', fontWeight: 800, fontSize: '1.1rem' }}>{selectedStudent.student.name}</div>
                    <div style={{ color: '#64748b', fontSize: '0.78rem' }}>{selectedStudent.app.indexNumber} · {selectedStudent.student.stream} Stream</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                  {[
                    { l: 'School',      v: selectedStudent.student.school },
                    { l: 'Dzongkhag',   v: selectedStudent.student.dzongkhag },
                    { l: 'DOB',         v: selectedStudent.student.dob },
                    { l: 'Gender',      v: selectedStudent.student.gender },
                    { l: 'CID',         v: selectedStudent.student.CID },
                    { l: 'Blood Group', v: selectedStudent.student.bloodGroup },
                  ].map(f => (
                    <div key={f.l} style={{ background: 'rgba(139,105,20,0.05)', borderRadius: '8px', padding: '8px 12px' }}>
                      <div style={{ color: '#475569', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '2px' }}>{f.l}</div>
                      <div style={{ color: '#1C1209', fontSize: '0.8rem' }}>{f.v}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 700, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>Academic Marks</div>
                  {Object.entries(selectedStudent.student.marks).map(([sub, mark]) => (
                    <div key={sub} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <div style={{ color: '#6B5D4F', fontSize: '0.78rem', textTransform: 'capitalize', width: '100px' }}>{sub}</div>
                      <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${mark}%`, background: mark >= 60 ? ACCENT : '#f87171', borderRadius: '3px' }}/>
                      </div>
                      <div style={{ color: '#1C1209', fontSize: '0.8rem', fontWeight: 700, width: '36px', textAlign: 'right' }}>{mark}%</div>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', paddingTop: '8px', borderTop: '1px solid rgba(148,163,184,0.1)' }}>
                    <span style={{ color: '#6B5D4F', fontSize: '0.8rem' }}>Aggregate</span>
                    <span style={{ color: ACCENT, fontWeight: 900, fontSize: '1rem' }}>{selectedStudent.student.aggregate}%</span>
                  </div>
                </div>
                <div style={{ background: 'rgba(139,105,20,0.06)', borderRadius: '10px', padding: '10px 14px' }}>
                  <span style={{ color: '#64748b', fontSize: '0.78rem' }}>Applied for: </span>
                  <span style={{ color: '#1C1209', fontSize: '0.78rem', fontWeight: 600 }}>{selectedStudent.course?.name || selectedStudent.app.courseId}</span>
                </div>
              </>
            ) : <div style={{ color: '#64748b', textAlign: 'center', padding: '24px' }}>Student data not available</div>}
          </div>
        </div>
      )}

      {/* ── Edit Course Modal ── */}
      {editCourse && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }} onClick={() => setEditCourse(null)}>
          <div style={{ background: '#FFFFFF', border: '1px solid rgba(139,105,20,0.2)', borderRadius: '20px', padding: '28px', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ color: '#1C1209', fontWeight: 800, margin: 0, fontSize: '1.1rem' }}>Edit Course</h2>
              <button onClick={() => setEditCourse(null)} style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            {/* Section: Course Details */}
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#9e9089', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>Course Details</div>
            <div style={{ marginBottom: '14px' }}>
              <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Course Name</label>
              <input type="text" value={editForm.name}
                onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} style={S.input} placeholder="e.g. BSc Computer Science"/>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
              <div>
                <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Duration</label>
                <input type="text" value={editForm.duration}
                  onChange={e => setEditForm(p => ({ ...p, duration: e.target.value }))} style={S.input} placeholder="e.g. 4 Years"/>
              </div>
              <div>
                <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Fee Structure</label>
                <input type="text" value={editForm.fee}
                  onChange={e => setEditForm(p => ({ ...p, fee: e.target.value }))} style={S.input} placeholder="e.g. Nu. 15,000/year"/>
              </div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Description</label>
              <textarea value={editForm.description}
                onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))}
                rows={3}
                style={{ ...S.input, resize: 'vertical', lineHeight: 1.5 }}
                placeholder="Brief course description shown to students"/>
            </div>

            {/* Section: Admission */}
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#9e9089', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>Admission</div>
            <div style={{ marginBottom: '14px' }}>
              <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Available Seats</label>
              <input type="number" min="1" value={editForm.seats}
                onChange={e => setEditForm(p => ({ ...p, seats: e.target.value }))} style={S.input}/>
            </div>

            {/* Section: Eligibility */}
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#9e9089', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>Eligibility</div>
            <div style={{ marginBottom: '14px' }}>
              <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Minimum Aggregate %</label>
              <input type="number" min="0" max="100" value={editForm.minAggregate}
                onChange={e => setEditForm(p => ({ ...p, minAggregate: e.target.value }))} style={S.input}/>
            </div>
            {(editCourse.eligibility.subjectRequirements || []).map(s => (
              <div key={s.subject} style={{ marginBottom: '14px' }}>
                <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px', textTransform: 'capitalize' }}>Min. {s.subject} %</label>
                <input type="number" min="0" max="100" value={editForm[`req_${s.subject}`] ?? s.minMark}
                  onChange={e => setEditForm(p => ({ ...p, [`req_${s.subject}`]: e.target.value }))} style={S.input}/>
              </div>
            ))}

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button onClick={() => setEditCourse(null)} style={{ ...S.btn('rgba(148,163,184,0.1)'), color: '#6B5D4F', flex: 1 }}>Cancel</button>
              <button onClick={saveEditCourse} style={{ ...S.btn(), flex: 1, background: 'linear-gradient(135deg,#6B4E10,#8B6914)' }}>Save &amp; Publish</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
