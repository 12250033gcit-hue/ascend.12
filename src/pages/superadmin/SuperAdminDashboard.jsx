import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockBCSEADatabase } from '../../data/mockData'
import { useStore } from '../../data/useStore'
import {
  addCollege, removeCollege,
  addCourse, updateCourse, removeCourse,
  addScholarship, updateScholarship, removeScholarship,
  getAdmins, addAdmin, removeAdmin,
} from '../../data/store'

const ACCENT = '#8B6914'
const S = {
  page:    { minHeight: '100vh', background: '#F5F0E8', fontFamily: "'Poppins', system-ui, sans-serif", display: 'flex' },
  sidebar: { width: '250px', minHeight: '100vh', background: '#FFFFFF', borderRight: '1px solid rgba(139,105,20,0.15)', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, zIndex: 100, boxShadow: '2px 0 16px rgba(0,0,0,0.06)' },
  main:    { marginLeft: '250px', flex: 1, padding: '28px', minHeight: '100vh' },
  card:    { background: '#FFFFFF', border: '1px solid rgba(139,105,20,0.1)', borderRadius: '16px', padding: '22px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  th:      { padding: '10px 14px', color: '#6B5D4F', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'left', borderBottom: '1px solid rgba(139,105,20,0.1)' },
  td:      { padding: '12px 14px', color: '#1C1209', fontSize: '0.82rem', borderBottom: '1px solid rgba(0,0,0,0.05)' },
  input:   { width: '100%', padding: '10px 12px', background: '#FFFFFF', border: '1px solid rgba(139,105,20,0.25)', borderRadius: '8px', color: '#1C1209', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' },
  btn:     (bg = ACCENT) => ({ padding: '8px 16px', background: bg, border: 'none', borderRadius: '8px', color: 'white', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }),
}


const STATUS_BADGE = (status) => ({
  pending:      { bg: 'rgba(245,158,11,0.1)',  text: '#92400E', border: 'rgba(245,158,11,0.25)' },
  approved:     { bg: 'rgba(16,185,129,0.1)',  text: '#065F46', border: 'rgba(16,185,129,0.25)' },
  rejected:     { bg: 'rgba(239,68,68,0.1)',   text: '#991B1B', border: 'rgba(239,68,68,0.25)'  },
  open:         { bg: 'rgba(16,185,129,0.1)',  text: '#065F46', border: 'rgba(16,185,129,0.25)' },
  closed:       { bg: 'rgba(148,163,184,0.1)', text: '#475569', border: 'rgba(148,163,184,0.2)'},
  'opening-soon':{ bg:'rgba(245,158,11,0.1)',  text: '#92400E', border: 'rgba(245,158,11,0.25)' },
})[status] || { bg: 'rgba(148,163,184,0.1)', text: '#475569', border: 'rgba(148,163,184,0.2)' }

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2,7)}`

function AppTab({ apps, colleges, courses, S, STATUS_BADGE, db }) {
  const [statusFilter, setStatusFilter] = useState('All')
  const [collegeFilter, setCollegeFilter] = useState('All')

  const filtered = apps.filter(a => {
    const statusOk  = statusFilter  === 'All' || a.status === statusFilter
    const collegeOk = collegeFilter === 'All' || a.collegeId === collegeFilter
    return statusOk && collegeOk
  })

  const ACCENT = '#8B6914'
  const counts = {
    All: apps.length,
    Submitted: apps.filter(a => a.status === 'Submitted').length,
    'Under Review': apps.filter(a => a.status === 'Under Review').length,
    Approved: apps.filter(a => a.status === 'Approved').length,
    Rejected: apps.filter(a => a.status === 'Rejected').length,
  }

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {Object.entries(counts).map(([s, n]) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              style={{ padding: '6px 14px', borderRadius: '20px', border: `1px solid ${statusFilter === s ? ACCENT : 'rgba(148,163,184,0.15)'}`, background: statusFilter === s ? 'rgba(139,105,20,0.15)' : 'transparent', color: statusFilter === s ? ACCENT : '#64748b', fontWeight: 600, fontSize: '0.75rem', cursor: 'pointer', fontFamily: 'inherit' }}>
              {s === 'All' ? `All (${n})` : `${s} (${n})`}
            </button>
          ))}
        </div>
        <select value={collegeFilter} onChange={e => setCollegeFilter(e.target.value)}
          style={{ ...S.input, width: 'auto', padding: '6px 12px', cursor: 'pointer', fontSize: '0.78rem' }}>
          <option value="All">All Colleges</option>
          {colleges.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={S.card}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#475569' }}>
            <div style={{ marginBottom:'8px', display:'flex', justifyContent:'center' }}><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8l7.89 5.26a2 2 0 0 0 2.22 0L21 8M5 19h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z"/></svg></div>
            <p style={{ fontSize: '0.85rem' }}>No applications found</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>{['Student', 'Index No.', 'College', 'Course / Scholarship', 'Submitted', 'Status'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map(app => {
                const st    = db[app.indexNumber]
                const col   = colleges.find(c => c.id === app.collegeId)
                const crs   = courses.find(c => c.id === app.courseId)
                const badge = STATUS_BADGE(app.status?.toLowerCase?.() || app.status)
                const name  = app.courseName || app.scholarshipName || crs?.name || app.courseId || '—'
                return (
                  <tr key={app.id}>
                    <td style={S.td}>
                      <div style={{ fontWeight: 600 }}>{st?.name || app.indexNumber}</div>
                      {st && <div style={{ color: '#475569', fontSize: '0.7rem' }}>{st.stream} · {st.dzongkhag}</div>}
                    </td>
                    <td style={{ ...S.td, color: '#6B5D4F', fontSize: '0.78rem' }}>{app.indexNumber}</td>
                    <td style={{ ...S.td, color: '#6B5D4F', fontSize: '0.78rem' }}>{col?.name || app.collegeId || (app.type === 'scholarship' ? app.provider || '—' : '—')}</td>
                    <td style={{ ...S.td, fontSize: '0.78rem', maxWidth: '180px' }}>
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
                      {app.type && <div style={{ color: '#475569', fontSize: '0.68rem', textTransform: 'capitalize' }}>{app.type}</div>}
                    </td>
                    <td style={{ ...S.td, color: '#64748b', fontSize: '0.75rem' }}>{app.submittedAt || '—'}</td>
                    <td style={S.td}>
                      <span style={{ background: badge.bg, color: badge.text, border: `1px solid ${badge.border}`, borderRadius: '20px', padding: '3px 10px', fontSize: '0.7rem', fontWeight: 700 }}>
                        {app.status || 'Submitted'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

const EMPTY_COLLEGE    = { name: '', location: '', established: '', description: '' }
const EMPTY_COURSE     = { name: '', collegeId: '', duration: '4 Years', seats: '30', fee: 'Nu. 18,000/year', minAggregate: '55', description: '' }
const EMPTY_SCHOLARSHIP= { name: '', provider: '', status: 'open', deadline: '', amount: '', eligibility: '', description: '' }
const EMPTY_ADMIN      = { name: '', email: '', password: '', college: '' }


function SANavIcon({ id }) {
  const icons = {
    chart:    'M3 3v18h18M7 17V9m4 8V5m4 12v-4',
    key:      'M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4',
    building: 'M3 21h18M3 7l9-4 9 4M6 21V7m12 14V7M9 21v-4h6v4',
    book:     'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
    diploma:  'M22 10v6M2 10l10-5 10 5-10 5-10-5zm4 5v5c3 3 9 3 12 0v-5',
    list:     'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 9l2 2 4-4',
    users:    'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 2a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm4 4v-1a2 2 0 0 0-2-2h-1',
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[id] || ''} />
    </svg>
  )
}

function SAStatIcon({ id, color }) {
  const icons = {
    building: 'M3 21h18M3 7l9-4 9 4M6 21V7m12 14V7M9 21v-4h6v4',
    book:     'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
    diploma:  'M22 10v6M2 10l10-5 10 5-10 5-10-5zm4 5v5c3 3 9 3 12 0v-5',
    users:    'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    list:     'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2',
    check:    'M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3',
  }
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[id] || ''} />
    </svg>
  )
}

export default function SuperAdminDashboard() {
  const navigate = useNavigate()
  const [admin, setAdmin]     = useState(null)
  const [tab, setTab]         = useState('overview')
  const [modal, setModal]     = useState(null)
  const [form, setForm]       = useState({})
  const [confirm, setConfirm] = useState(null)
  const [toast, setToast]     = useState('')
  const [admins, setAdminsState] = useState(() => getAdmins())
  const [showAdminPw, setShowAdminPw] = useState(false)

  // Live store — re-renders on every admin write
  const { colleges, courses, scholarships } = useStore()

  useEffect(() => {
    const a = localStorage.getItem('ascend_superadmin')
    if (!a) { navigate('/superadmin-login'); return }
    setAdmin(JSON.parse(a))
  }, [navigate])

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000) }
  const logout = () => { localStorage.removeItem('ascend_superadmin'); navigate('/superadmin-login') }
  const refreshAdmins = () => setAdminsState(getAdmins())

  /* ─── helpers ─── */
  const resolveCid = (app) =>
    app.courseId && typeof app.courseId === 'object' ? app.courseId.courseId : app.courseId

  const allApps = () => {
    const raw = JSON.parse(localStorage.getItem('ascend_applications') || '[]')
    return raw.map(r => {
      const courseId = resolveCid(r)
      const course   = courses.find(c => c.id === courseId)
      return { ...r, courseId, collegeId: course?.collegeId || '' }
    })
  }

  const stats = {
    colleges:     colleges.length,
    courses:      courses.length,
    scholarships: scholarships.length,
    students:     Object.keys(mockBCSEADatabase).length,
    totalApps:    allApps().length,
    pending:      allApps().filter(a => ['Submitted', 'Under Review'].includes(a.status)).length,
    approved:     allApps().filter(a => a.status === 'Approved').length,
  }

  /* ─── College actions ─── */
  const handleAddCollege = () => {
    if (!form.name?.trim() || !form.location?.trim()) return
    addCollege({ id: `col-${uid()}`, name: form.name.trim(), location: form.location.trim(), logo: '', color: '#6366f1', established: Number(form.established) || 2024, description: form.description || '' })
    setModal(null); showToast('College added — students can now see it.')
  }
  const handleDeleteCollege = () => { removeCollege(confirm.id); setConfirm(null); showToast('College and its courses removed.') }

  /* ─── Course actions ─── */
  const handleAddCourse = () => {
    if (!form.name?.trim() || !form.collegeId) return
    addCourse({
      id: `course-${uid()}`, collegeId: form.collegeId, name: form.name.trim(),
      duration: form.duration || '4 Years', seats: Number(form.seats) || 30,
      fee: form.fee || 'Nu. 18,000/year', category: 'General', description: form.description || '',
      eligibility: { minAggregate: Number(form.minAggregate) || 55, subjectRequirements: [], streams: ['Science', 'Arts', 'Commerce'] },
      highlights: [],
    })
    setModal(null); showToast('Course added — students can now apply.')
  }
  const handleEditCourse = () => {
    updateCourse({
      ...modal.data,
      name: form.name, seats: Number(form.seats), fee: form.fee, description: form.description,
      eligibility: { ...modal.data.eligibility, minAggregate: Number(form.minAggregate) }
    })
    setModal(null); showToast('Course updated — changes visible to students.')
  }
  const handleDeleteCourse = () => { removeCourse(confirm.id); setConfirm(null); showToast('Course removed.') }

  /* ─── Admin account actions ─── */
  const handleAddAdmin = () => {
    if (!form.name?.trim() || !form.email?.trim() || !form.password?.trim() || !form.college) return
    if (admins.find(a => a.email === form.email)) { showToast('An admin with this email already exists.'); return }
    const col = colleges.find(c => c.id === form.college)
    addAdmin({ id: `admin-${uid()}`, name: form.name.trim(), email: form.email.trim(), password: form.password.trim(), college: form.college, fullName: col?.name || form.college })
    refreshAdmins(); setModal(null); showToast('Admin account created — they can now log in.')
  }
  const handleDeleteAdmin = () => { removeAdmin(confirm.id); refreshAdmins(); setConfirm(null); showToast('Admin account removed.') }
  const openAddAdmin = () => { setForm({ ...EMPTY_ADMIN, college: colleges[0]?.id || '' }); setModal({ type: 'addAdmin' }) }

  /* ─── Scholarship actions ─── */
  const handleAddScholarship = () => {
    if (!form.name?.trim() || !form.provider?.trim()) return
    addScholarship({ id: `sch-${uid()}`, name: form.name.trim(), provider: form.provider.trim(), status: form.status || 'open', deadline: form.deadline, amount: form.amount, description: form.description, eligibility: form.eligibility, color: '#6366f1', logo: '', benefits: [], documents: [] })
    setModal(null); showToast('Scholarship added — students can now see it.')
  }
  const handleEditScholarship = () => {
    updateScholarship({ ...modal.data, name: form.name, provider: form.provider, status: form.status, deadline: form.deadline, amount: form.amount, eligibility: form.eligibility, description: form.description })
    setModal(null); showToast('Scholarship updated.')
  }
  const handleDeleteScholarship = () => { removeScholarship(confirm.id); setConfirm(null); showToast('Scholarship removed.') }

  /* ─── Modal openers ─── */
  const openAddCollege    = () => { setForm({...EMPTY_COLLEGE});    setModal({ type: 'addCollege' }) }
  const openEditCourse    = (c) => { setForm({ name: c.name, seats: c.seats, fee: c.fee, description: c.description, minAggregate: c.eligibility.minAggregate }); setModal({ type: 'editCourse', data: c }) }
  const openAddCourse     = () => { setForm({ ...EMPTY_COURSE, collegeId: colleges[0]?.id || '' }); setModal({ type: 'addCourse' }) }
  const openEditSchol     = (s) => { setForm({ name: s.name, provider: s.provider, status: s.status, deadline: s.deadline || '', amount: s.amount || '', eligibility: s.eligibility || '', description: s.description || '' }); setModal({ type: 'editScholarship', data: s }) }
  const openAddSchol      = () => { setForm({...EMPTY_SCHOLARSHIP}); setModal({ type: 'addScholarship' }) }

  const NAV = [
    { id: 'overview',     icon: 'chart',    label: 'System Overview' },
    { id: 'admins',       icon: 'key',      label: 'Admin Accounts' },
    { id: 'colleges',     icon: 'building', label: 'Colleges' },
    { id: 'courses',      icon: 'book',     label: 'Courses' },
    { id: 'scholarships', icon: 'diploma',  label: 'Scholarships' },
    { id: 'applications', icon: 'list',     label: 'Applications' },
    { id: 'students',     icon: 'users',    label: 'Student Records' },
  ]

  if (!admin) return null

  return (
    <div style={S.page}>
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,105,20,0.07), transparent)', filter: 'blur(80px)' }}/>
      </div>

      {/* ── Sidebar ── */}
      <aside style={S.sidebar}>
        <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid rgba(139,105,20,0.12)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg,#6B4E10,#8B6914)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 20h20M5 20l2-8 5 4 5-4 2 8"/><circle cx="12" cy="8" r="2"/><path d="M5 12L2 8l4 1 3-4 3 4 3-4 3 4 4-1-3 4"/></svg></div>
            <div>
              <div style={{ color: ACCENT, fontWeight: 800, fontSize: '0.82rem' }}>Super Admin</div>
              <div style={{ color: '#475569', fontSize: '0.65rem' }}>ASCEND System</div>
            </div>
          </div>
        </div>
        <nav style={{ flex: 1, padding: '12px 8px' }}>
          {NAV.map(n => (
            <button key={n.id} onClick={() => setTab(n.id)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', border: 'none', background: tab === n.id ? 'rgba(139,105,20,0.12)' : 'transparent', color: tab === n.id ? ACCENT : '#64748b', fontWeight: tab === n.id ? 700 : 500, fontSize: '0.85rem', cursor: 'pointer', marginBottom: '2px', textAlign: 'left', fontFamily: 'inherit', transition: 'all 0.2s' }}>
              <SANavIcon id={n.icon} />{n.label}
              {tab === n.id && <div style={{ marginLeft: 'auto', width: '3px', height: '16px', background: ACCENT, borderRadius: '2px' }}/>}
            </button>
          ))}
        </nav>
        <div style={{ padding: '12px 8px', borderTop: '1px solid rgba(139,105,20,0.1)', borderBottom: '1px solid rgba(139,105,20,0.1)' }}>
          <div style={{ color: '#334155', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', padding: '0 12px 6px' }}>Quick Access</div>
          <a href="/admin-login" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '8px', color: '#8B6914', fontSize: '0.78rem', textDecoration: 'none', fontWeight: 600 }}>College Admin →</a>
          <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '8px', color: '#475569', fontSize: '0.78rem', textDecoration: 'none' }}>Student Portal →</a>
        </div>
        <div style={{ padding: '16px' }}>
          <div style={{ color: '#6B5D4F', fontSize: '0.75rem', marginBottom: '4px' }}>{admin.name}</div>
          <div style={{ color: '#475569', fontSize: '0.68rem', marginBottom: '12px' }}>{admin.email}</div>
          <button onClick={logout} style={{ ...S.btn('rgba(239,68,68,0.15)'), color: '#991B1B', border: '1px solid rgba(239,68,68,0.25)', width: '100%' }}>Sign Out</button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main style={{ ...S.main, position: 'relative', zIndex: 10 }}>
        {toast && (
          <div style={{ position: 'fixed', top: '20px', right: '20px', background: '#FFFFFF', border: '1px solid rgba(139,105,20,0.3)', borderRadius: '12px', padding: '12px 18px', color: '#1C1209', fontSize: '0.85rem', zIndex: 999, boxShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>{toast}</div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
          <div>
            <h1 style={{ color: '#1C1209', fontWeight: 800, fontSize: '1.5rem', margin: 0 }}>{NAV.find(n => n.id === tab)?.icon} {NAV.find(n => n.id === tab)?.label}</h1>
            <p style={{ color: '#64748b', fontSize: '0.8rem', margin: '4px 0 0' }}>ASCEND · Bhutan College Discovery Platform</p>
          </div>
          <div style={{ background: 'rgba(139,105,20,0.1)', border: '1px solid rgba(139,105,20,0.25)', borderRadius: '10px', padding: '8px 14px', color: ACCENT, fontSize: '0.75rem', fontWeight: 700 }}>Super Admin</div>
        </div>

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '20px' }}>
              {[
                { label: 'Colleges',     value: stats.colleges,     icon: 'building', color: ACCENT },
                { label: 'Courses',      value: stats.courses,      icon: 'book',     color: '#8B6914' },
                { label: 'Scholarships', value: stats.scholarships, icon: 'diploma',  color: '#92400E' },
                { label: 'Students',     value: stats.students,     icon: 'users',    color: '#065F46' },
              ].map(s => (
                <div key={s.label} style={{ ...S.card, textAlign: 'center' }}>
                  <div style={{ marginBottom: '8px', display:'flex', justifyContent:'center' }}><SAStatIcon id={s.icon} color={s.color} /></div>
                  <div style={{ color: s.color, fontSize: '2.2rem', fontWeight: 900 }}>{s.value}</div>
                  <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '2px' }}>{s.label}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px', marginBottom: '20px' }}>
              {[
                { label: 'Total Applications', value: stats.totalApps, icon: 'list',     color: ACCENT },
                { label: 'Pending Review',     value: stats.pending,   icon: '⏳', color: '#92400E' },
                { label: 'Approved',           value: stats.approved,  icon: 'check',  color: '#065F46' },
              ].map(s => (
                <div key={s.label} style={{ ...S.card, display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ display:'flex', justifyContent:'center', marginBottom:'4px' }}><SAStatIcon id={s.icon} color={s.color} /></div>
                  <div>
                    <div style={{ color: s.color, fontSize: '1.8rem', fontWeight: 900 }}>{s.value}</div>
                    <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={S.card}>
                <h3 style={{ color: '#1C1209', fontWeight: 700, margin: '0 0 14px', fontSize: '0.95rem' }}>Colleges</h3>
                {colleges.map(c => (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(148,163,184,0.06)', alignItems: 'center' }}>
                    <div>
                      <div style={{ color: '#1C1209', fontSize: '0.82rem', fontWeight: 600 }}>{c.name}</div>
                      <div style={{ color: '#475569', fontSize: '0.7rem' }}>{c.location}</div>
                    </div>
                    <span style={{ color: '#64748b', fontSize: '0.72rem' }}>{courses.filter(x => x.collegeId === c.id).length} courses</span>
                  </div>
                ))}
              </div>
              <div style={S.card}>
                <h3 style={{ color: '#1C1209', fontWeight: 700, margin: '0 0 14px', fontSize: '0.95rem' }}>Scholarships</h3>
                {scholarships.map(s => {
                  const badge = STATUS_BADGE(s.status)
                  return (
                    <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(148,163,184,0.06)', alignItems: 'center' }}>
                      <div>
                        <div style={{ color: '#1C1209', fontSize: '0.82rem', fontWeight: 600 }}>{s.name}</div>
                        <div style={{ color: '#475569', fontSize: '0.7rem' }}>{s.provider}</div>
                      </div>
                      <span style={{ background: badge.bg, color: badge.text, border: `1px solid ${badge.border}`, borderRadius: '20px', padding: '2px 8px', fontSize: '0.68rem', fontWeight: 700, textTransform: 'capitalize' }}>{s.status}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}

        {/* ── ADMINS ── */}
        {tab === 'admins' && (
          <>
            <div style={{ background: 'rgba(139,105,20,0.06)', border: '1px solid rgba(139,105,20,0.2)', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              <p style={{ color: '#6B5D4F', fontSize: '0.8rem', margin: 0 }}>Admin accounts are created exclusively by Super Admin. Each admin is tied to one college and can only manage that college's data.</p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '14px' }}>
              <button onClick={openAddAdmin} style={{ ...S.btn(), background: 'linear-gradient(135deg,#6B4E10,#8B6914)', padding: '10px 20px' }}>+ Create Admin Account</button>
            </div>
            <div style={S.card}>
              {admins.length === 0 ? (
                <p style={{ color: '#475569', textAlign: 'center', padding: '24px 0', fontSize: '0.85rem' }}>No admin accounts yet. Create one to get started.</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead><tr>{['Admin Name', 'Email', 'College', 'Action'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
                  <tbody>
                    {admins.map(a => {
                      const col = colleges.find(c => c.id === a.college)
                      return (
                        <tr key={a.id}>
                          <td style={S.td}><span style={{ fontWeight: 700 }}>{a.name}</span></td>
                          <td style={{ ...S.td, color: '#8B6914' }}>{a.email}</td>
                          <td style={{ ...S.td, color: '#6B5D4F' }}>{col?.name || a.college}</td>
                          <td style={S.td}>
                            <button onClick={() => setConfirm({ type: 'admin', id: a.id, name: a.name })}
                              style={{ ...S.btn('rgba(239,68,68,0.1)'), color: '#991B1B', border: '1px solid rgba(239,68,68,0.25)', fontSize: '0.72rem', padding: '5px 10px' }}>
                              Revoke
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {/* ── COLLEGES ── */}
        {tab === 'colleges' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '14px' }}>
              <button onClick={openAddCollege} style={{ ...S.btn(), background: 'linear-gradient(135deg,#6B4E10,#8B6914)', padding: '10px 20px' }}>+ Add College</button>
            </div>
            <div style={S.card}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>{['College', 'Location', 'Est.', 'Courses', 'Action'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
                <tbody>
                  {colleges.map(c => (
                    <tr key={c.id}>
                      <td style={S.td}><div style={{ fontWeight: 700 }}>{c.name}</div><div style={{ color: '#475569', fontSize: '0.72rem' }}>{c.description?.slice(0, 60)}</div></td>
                      <td style={{ ...S.td, color: '#6B5D4F' }}>{c.location}</td>
                      <td style={{ ...S.td, color: '#6B5D4F' }}>{c.established}</td>
                      <td style={{ ...S.td, color: ACCENT, fontWeight: 700 }}>{courses.filter(x => x.collegeId === c.id).length}</td>
                      <td style={S.td}>
                        <button onClick={() => setConfirm({ type: 'college', id: c.id, name: c.name })}
                          style={{ ...S.btn('rgba(239,68,68,0.1)'), color: '#991B1B', border: '1px solid rgba(239,68,68,0.25)', fontSize: '0.72rem', padding: '5px 10px' }}>Remove</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ── COURSES ── */}
        {tab === 'courses' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '14px' }}>
              <button onClick={openAddCourse} style={{ ...S.btn(), background: 'linear-gradient(135deg,#6B4E10,#8B6914)', padding: '10px 20px' }}>+ Add Course</button>
            </div>
            <div style={S.card}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>{['Course', 'College', 'Seats', 'Min %', 'Fee', 'Action'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
                <tbody>
                  {courses.map(c => {
                    const col = colleges.find(x => x.id === c.collegeId)
                    return (
                      <tr key={c.id}>
                        <td style={S.td}><div style={{ fontWeight: 600 }}>{c.name}</div></td>
                        <td style={{ ...S.td, color: '#6B5D4F', fontSize: '0.75rem' }}>{col?.name || c.collegeId}</td>
                        <td style={S.td}>{c.seats}</td>
                        <td style={{ ...S.td, color: ACCENT, fontWeight: 700 }}>{c.eligibility.minAggregate}%</td>
                        <td style={{ ...S.td, color: '#6B5D4F', fontSize: '0.75rem' }}>{c.fee}</td>
                        <td style={S.td}>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button onClick={() => openEditCourse(c)} style={{ ...S.btn('rgba(139,105,20,0.1)'), color: ACCENT, border: `1px solid rgba(139,105,20,0.25)`, fontSize: '0.7rem', padding: '4px 8px' }}>Edit</button>
                            <button onClick={() => setConfirm({ type: 'course', id: c.id, name: c.name })} style={{ ...S.btn('rgba(239,68,68,0.1)'), color: '#991B1B', border: '1px solid rgba(239,68,68,0.25)', fontSize: '0.7rem', padding: '4px 8px' }}>Remove</button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ── SCHOLARSHIPS ── */}
        {tab === 'scholarships' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '14px' }}>
              <button onClick={openAddSchol} style={{ ...S.btn(), background: 'linear-gradient(135deg,#6B4E10,#8B6914)', padding: '10px 20px' }}>+ Add Scholarship</button>
            </div>
            <div style={{ display: 'grid', gap: '14px' }}>
              {scholarships.map(s => {
                const badge = STATUS_BADGE(s.status)
                return (
                  <div key={s.id} style={{ ...S.card, display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ fontSize: '2rem', flexShrink: 0 }}>{s.logo || ''}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ color: '#1C1209', fontWeight: 700, fontSize: '0.95rem' }}>{s.name}</div>
                      <div style={{ color: '#6B5D4F', fontSize: '0.78rem' }}>{s.provider}</div>
                      <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '2px' }}>{s.amount}{s.deadline ? ` · Deadline: ${s.deadline}` : ''}</div>
                    </div>
                    <span style={{ background: badge.bg, color: badge.text, border: `1px solid ${badge.border}`, borderRadius: '20px', padding: '4px 12px', fontSize: '0.72rem', fontWeight: 700, textTransform: 'capitalize', flexShrink: 0 }}>{s.status}</span>
                    <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                      <button onClick={() => openEditSchol(s)} style={{ ...S.btn('rgba(139,105,20,0.1)'), color: ACCENT, border: `1px solid rgba(139,105,20,0.25)` }}>Edit</button>
                      <button onClick={() => setConfirm({ type: 'scholarship', id: s.id, name: s.name })} style={{ ...S.btn('rgba(239,68,68,0.1)'), color: '#991B1B', border: '1px solid rgba(239,68,68,0.25)' }}>Remove</button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* ── APPLICATIONS ── */}
        {tab === 'applications' && (
          <AppTab
            apps={allApps()}
            colleges={colleges}
            courses={courses}
            S={S}
            STATUS_BADGE={STATUS_BADGE}
            db={mockBCSEADatabase}
          />
        )}

        {/* ── STUDENTS ── */}
        {tab === 'students' && (
          <div style={S.card}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr>{['Name', 'Index No.', 'Stream', 'School', 'Aggregate', 'CID'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
              <tbody>
                {Object.entries(mockBCSEADatabase).map(([idx, st]) => (
                  <tr key={idx}>
                    <td style={S.td}><span style={{ fontWeight: 600 }}>{st.name}</span></td>
                    <td style={{ ...S.td, color: '#6B5D4F' }}>{idx}</td>
                    <td style={{ ...S.td, color: ACCENT }}>{st.stream}</td>
                    <td style={{ ...S.td, color: '#6B5D4F', fontSize: '0.75rem' }}>{st.school}</td>
                    <td style={{ ...S.td, fontWeight: 700, color: st.aggregate >= 60 ? '#34d399' : '#f87171' }}>{st.aggregate}%</td>
                    <td style={{ ...S.td, color: '#64748b', fontSize: '0.75rem' }}>{st.CID}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* ── Confirm Delete ── */}
      {confirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ background: '#FFFFFF', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '16px', padding: '28px', maxWidth: '380px', width: '100%', fontFamily: 'inherit' }}>
            <div style={{ marginBottom: '12px', display:'flex', justifyContent:'center' }}><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#92400E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
            <h3 style={{ color: '#1C1209', fontWeight: 800, margin: '0 0 8px' }}>Confirm Removal</h3>
            <p style={{ color: '#6B5D4F', fontSize: '0.85rem', margin: '0 0 8px' }}>Remove <strong style={{ color: '#991B1B' }}>{confirm.name}</strong>? This cannot be undone.</p>
            {confirm.type === 'college' && <p style={{ color: '#92400E', fontSize: '0.78rem', margin: '0 0 20px' }}>All courses under this college will also be removed.</p>}
            <div style={{ height: '16px' }}/>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setConfirm(null)} style={{ ...S.btn('rgba(148,163,184,0.1)'), color: '#6B5D4F', flex: 1 }}>Cancel</button>
              <button onClick={confirm.type === 'college' ? handleDeleteCollege : confirm.type === 'course' ? handleDeleteCourse : confirm.type === 'admin' ? handleDeleteAdmin : handleDeleteScholarship}
                style={{ ...S.btn('rgba(239,68,68,0.8)'), flex: 1, color: 'white' }}>Remove</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add / Edit Modal ── */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', overflowY: 'auto' }} onClick={() => setModal(null)}>
          <div style={{ background: '#FFFFFF', border: '1px solid rgba(139,105,20,0.25)', borderRadius: '20px', padding: '28px', width: '100%', maxWidth: '460px', fontFamily: 'inherit', maxHeight: '85vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ color: '#1C1209', fontWeight: 800, margin: 0, fontSize: '1.1rem' }}>
                {{ addCollege: 'Add College', addCourse: 'Add Course', editCourse: 'Edit Course', addScholarship: 'Add Scholarship', editScholarship: 'Edit Scholarship', addAdmin: 'Create Admin Account' }[modal.type]}
              </h2>
              <button onClick={() => setModal(null)} style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gap: '14px' }}>
              {/* ── Admin fields ── */}
              {modal.type === 'addAdmin' && (
                <>
                  {[{ l: 'Admin Full Name *', k: 'name', p: 'e.g. Tshering Dorji', t: 'text' }, { l: 'Email Address *', k: 'email', p: 'e.g. admin@college.edu.bt', t: 'email' }].map(f => (
                    <div key={f.k}>
                      <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>{f.l}</label>
                      <input type={f.t} value={form[f.k] || ''} onChange={e => setForm(p => ({ ...p, [f.k]: e.target.value }))} placeholder={f.p} style={S.input}/>
                    </div>
                  ))}
                  <div>
                    <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Password *</label>
                    <div style={{ position: 'relative' }}>
                      <input type={showAdminPw ? 'text' : 'password'} value={form.password || ''} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="Set a strong password" style={{ ...S.input, paddingRight: '40px' }}/>
                      <button type="button" onClick={() => setShowAdminPw(p => !p)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{showAdminPw ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></> : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>}</svg></button>
                    </div>
                  </div>
                  <div>
                    <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Assign to College *</label>
                    <select value={form.college || ''} onChange={e => setForm(p => ({ ...p, college: e.target.value }))} style={{ ...S.input, cursor: 'pointer' }}>
                      <option value="" style={{ background: '#FFFFFF' }}>— Select College —</option>
                      {colleges.map(c => <option key={c.id} value={c.id} style={{ background: '#FFFFFF' }}>{c.name}</option>)}
                    </select>
                  </div>
                  <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '8px', padding: '10px 12px' }}>
                    <p style={{ color: '#92400E', fontSize: '0.75rem', margin: 0 }}>Share these credentials securely with the admin. They will be able to log in and manage their college immediately.</p>
                  </div>
                </>
              )}

              {/* ── College fields ── */}
              {modal.type === 'addCollege' && (
                <>
                  {[{ l: 'College Name *', k: 'name', p: 'e.g. Royal Thimphu College' }, { l: 'Location *', k: 'location', p: 'e.g. Thimphu' }, { l: 'Established Year', k: 'established', p: '2009' }, { l: 'Description', k: 'description', p: 'Brief overview...' }].map(f => (
                    <div key={f.k}>
                      <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>{f.l}</label>
                      <input value={form[f.k] || ''} onChange={e => setForm(p => ({ ...p, [f.k]: e.target.value }))} placeholder={f.p} style={S.input}/>
                    </div>
                  ))}
                </>
              )}

              {/* ── Course fields ── */}
              {(modal.type === 'addCourse' || modal.type === 'editCourse') && (
                <>
                  <div>
                    <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Course Name *</label>
                    <input value={form.name || ''} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. BSc Computer Science" style={S.input}/>
                  </div>
                  {modal.type === 'addCourse' && (
                    <div>
                      <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>College *</label>
                      <select value={form.collegeId || ''} onChange={e => setForm(p => ({ ...p, collegeId: e.target.value }))} style={{ ...S.input, cursor: 'pointer' }}>
                        <option value="" style={{ background: '#FFFFFF' }}>— Select College —</option>
                        {colleges.map(c => <option key={c.id} value={c.id} style={{ background: '#FFFFFF' }}>{c.name}</option>)}
                      </select>
                    </div>
                  )}
                  {[{ l: 'Duration', k: 'duration', p: '4 Years' }, { l: 'Seats', k: 'seats', p: '30' }, { l: 'Fee', k: 'fee', p: 'Nu. 18,000/year' }, { l: 'Min. Aggregate %', k: 'minAggregate', p: '55' }].map(f => (
                    <div key={f.k}>
                      <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>{f.l}</label>
                      <input value={form[f.k] ?? ''} onChange={e => setForm(p => ({ ...p, [f.k]: e.target.value }))} placeholder={f.p} style={S.input}/>
                    </div>
                  ))}
                  <div>
                    <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Description</label>
                    <input value={form.description || ''} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Course overview..." style={S.input}/>
                  </div>
                </>
              )}

              {/* ── Scholarship fields ── */}
              {(modal.type === 'addScholarship' || modal.type === 'editScholarship') && (
                <>
                  {[{ l: 'Scholarship Name *', k: 'name', p: 'e.g. RUB Excellence Award' }, { l: 'Provider *', k: 'provider', p: 'e.g. Royal University of Bhutan' }, { l: 'Amount', k: 'amount', p: 'e.g. Full Tuition + Stipend' }, { l: 'Deadline (YYYY-MM-DD)', k: 'deadline', p: '2026-12-31' }, { l: 'Eligibility', k: 'eligibility', p: 'e.g. Aggregate ≥ 70%' }, { l: 'Description', k: 'description', p: 'Brief description...' }].map(f => (
                    <div key={f.k}>
                      <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>{f.l}</label>
                      <input value={form[f.k] || ''} onChange={e => setForm(p => ({ ...p, [f.k]: e.target.value }))} placeholder={f.p} style={S.input}/>
                    </div>
                  ))}
                  <div>
                    <label style={{ color: '#6B5D4F', fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Status</label>
                    <select value={form.status || 'open'} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} style={{ ...S.input, cursor: 'pointer' }}>
                      {['open', 'opening-soon', 'closed'].map(v => <option key={v} value={v} style={{ background: '#FFFFFF' }}>{v}</option>)}
                    </select>
                  </div>
                </>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '22px' }}>
              <button onClick={() => setModal(null)} style={{ ...S.btn('rgba(148,163,184,0.1)'), color: '#6B5D4F', flex: 1 }}>Cancel</button>
              <button onClick={{ addCollege: handleAddCollege, addCourse: handleAddCourse, editCourse: handleEditCourse, addScholarship: handleAddScholarship, editScholarship: handleEditScholarship, addAdmin: handleAddAdmin }[modal.type]}
                style={{ ...S.btn(), flex: 1, background: 'linear-gradient(135deg,#6B4E10,#8B6914)' }}>
                {modal.type.startsWith('add') ? 'Add' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
