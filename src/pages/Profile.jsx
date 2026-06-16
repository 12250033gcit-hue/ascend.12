import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth, useApplications } from '../hooks/useAuth'
import { mockBCSEADatabase } from '../data/mockData'


const getColor = m => m >= 70 ? '#34d399' : m >= 55 ? '#60a5fa' : m >= 45 ? '#fbbf24' : '#f87171'
const getGrade = m => m >= 70 ? 'A' : m >= 55 ? 'B' : m >= 45 ? 'C' : m >= 35 ? 'D' : 'F'

export default function Profile() {
  const { user, logout, updateUser } = useAuth()
  const { applications, refresh } = useApplications(user?.indexNumber)
  const navigate = useNavigate()
  const student = user?.indexNumber ? mockBCSEADatabase[user.indexNumber] : null
  const photoRef = useRef(null)
  const photoKey = user?.indexNumber ? `ascend_photo_${user.indexNumber}` : null

  const [photo, setPhoto]           = useState(() => photoKey ? localStorage.getItem(photoKey) || null : null)
  const [editingAccount, setEditingAccount] = useState(false)
  const [editEmail, setEditEmail]   = useState('')
  const [editPhone, setEditPhone]   = useState('')
  const [saveError, setSaveError]   = useState('')
  const [saveOk, setSaveOk]         = useState(false)

  const handlePhotoChange = e => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      setPhoto(ev.target.result)
      if (photoKey) {
        localStorage.setItem(photoKey, ev.target.result)
        window.dispatchEvent(new CustomEvent('ascend-photo-update'))
      }
    }
    reader.readAsDataURL(file)
  }


  useEffect(() => {
    window.addEventListener('ascend-applications-update', refresh)
    return () => window.removeEventListener('ascend-applications-update', refresh)
  }, [refresh])

  const marks = student?.marks || student?.subjects || {}
  const markEntries = Object.entries(marks)
  const vals = markEntries.map(([,v]) => v)
  const avg = vals.length ? Math.round(vals.reduce((a,b)=>a+b,0)/vals.length) : 0

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div className="page-container max-w-lg mx-auto">
      <div className="mb-6">
        <h1 className="section-title text-2xl">My Profile</h1>
        <p className="section-subtitle">Manage your account</p>
      </div>

      {/* Avatar + photo upload */}
      <div className="card text-center mb-4">
        <div className="relative w-24 h-24 mx-auto mb-3">
          <div className="w-24 h-24 rounded-full overflow-hidden flex items-center justify-center text-4xl font-black"
            style={{ background: photo ? 'transparent' : 'rgba(26,23,20,0.08)', border: '2px solid #e8e3dc', color: '#1a1714' }}>
            {photo
              ? <img src={photo} alt="Profile" className="w-full h-full object-cover"/>
              : (user?.name?.charAt(0) || 'S')
            }
          </div>
          <button onClick={() => photoRef.current?.click()}
            className="absolute bottom-0 right-0 w-7 h-7 rounded-full flex items-center justify-center shadow-md"
            style={{ background: '#1a1714', border: '2px solid #f7f4ef' }}>
            <svg className="w-3.5 h-3.5" fill="none" stroke="#f7f4ef" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          </button>
          <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange}/>
        </div>
        <h2 className="text-xl font-black" style={{ color: '#1a1714' }}>{user?.name}</h2>
        <p className="text-sm mt-0.5" style={{ color: '#9e9089' }}>{user?.email || user?.phone}</p>
        {student && <p className="text-xs mt-1" style={{ color: '#9e9089' }}>{student.stream} Stream · {student.college}</p>}
        <div className="flex justify-center gap-6 mt-4 pt-4" style={{ borderTop: '1px solid rgba(26,23,20,0.06)' }}>
          <div className="text-center">
            <div className="text-2xl font-black" style={{ color: '#1a1714' }}>{applications.length}</div>
            <div className="text-xs" style={{ color: '#9e9089' }}>Applications</div>
          </div>
          <div className="w-px" style={{ background: 'rgba(26,23,20,0.06)' }}/>
          <div className="text-center">
            <div className="text-2xl font-black" style={{ color: '#1a1714' }}>{user?.indexNumber}</div>
            <div className="text-xs" style={{ color: '#9e9089' }}>Index No.</div>
          </div>
          {vals.length > 0 && <>
            <div className="w-px" style={{ background: 'rgba(26,23,20,0.06)' }}/>
            <div className="text-center">
              <div className="text-2xl font-black" style={{ color: getColor(avg) }}>{avg}%</div>
              <div className="text-xs" style={{ color: '#9e9089' }}>Aggregate</div>
            </div>
          </>}
        </div>
      </div>

      {/* Basic Details */}
      <div className="card mb-4">
        <div className="flex items-center gap-2 mb-4">
          <div style={{ width: 4, height: 18, borderRadius: 4, background: '#aa8453' }} />
          <h3 className="font-bold" style={{ color: '#1a1714' }}>Basic Details</h3>
          <span className="ml-auto text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'rgba(52,211,153,0.1)', color: '#34d399' }}>BCSEA Verified</span>
        </div>
        <div className="grid grid-cols-2 gap-x-4">
          {[
            { label: 'CID No / Reference', value: student?.CID || '—', full: true },
            { label: 'Name of Student',    value: user?.name || '—' },
            { label: 'Gender',             value: student?.gender || '—' },
            { label: 'Student Code',       value: user?.indexNumber || '—' },
            { label: 'Date of Birth',      value: student?.dob || '—' },
            { label: 'Academic Year',      value: student?.year || '2024' },
            { label: 'Class',              value: student?.class || 'XII' },
            { label: 'Section',            value: student?.section || '—' },
            { label: 'Stream',             value: student?.stream || '—' },
            { label: 'Blood Group',        value: student?.bloodGroup || '—' },
          ].map(item => (
            <div key={item.label} className={`py-2.5 ${item.full ? 'col-span-2' : ''}`} style={{ borderBottom: '1px solid rgba(26,23,20,0.04)' }}>
              <p className="text-xs mb-0.5" style={{ color: '#9e9089' }}>{item.label}</p>
              <p className="text-sm font-semibold" style={{ color: '#1a1714' }}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* School Details */}
      <div className="card mb-4">
        <div className="flex items-center gap-2 mb-4">
          <div style={{ width: 4, height: 18, borderRadius: 4, background: '#0ea5e9' }} />
          <h3 className="font-bold" style={{ color: '#1a1714' }}>School Details</h3>
        </div>
        <div className="grid grid-cols-2 gap-x-4">
          {[
            { label: 'School',              value: student?.school || student?.college || '—', full: true },
            { label: 'Dzongkhag / Thromde', value: student?.dzongkhag || '—' },
            { label: 'Gewog',               value: student?.gewog || '—' },
            { label: 'Village',             value: student?.village || '—' },
            { label: 'Level',               value: 'Higher Secondary School' },
            { label: 'School Type',         value: student?.schoolType || 'Public School' },
          ].map(item => (
            <div key={item.label} className={`py-2.5 ${item.full ? 'col-span-2' : ''}`} style={{ borderBottom: '1px solid rgba(26,23,20,0.04)' }}>
              <p className="text-xs mb-0.5" style={{ color: '#9e9089' }}>{item.label}</p>
              <p className="text-sm font-semibold" style={{ color: '#1a1714' }}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Account / Login Info */}
      <div className="card mb-4">
        <div className="flex items-center gap-2 mb-4">
          <div style={{ width: 4, height: 18, borderRadius: 4, background: '#7c3aed' }} />
          <h3 className="font-bold" style={{ color: '#1a1714' }}>Account Information</h3>
          {!editingAccount && (
            <button
              onClick={() => { setEditEmail(user?.email || ''); setEditPhone(user?.phone || ''); setSaveError(''); setSaveOk(false); setEditingAccount(true) }}
              className="ml-auto flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full"
              style={{ background: 'rgba(124,58,237,0.08)', color: '#7c3aed', border: 'none', cursor: 'pointer' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Edit
            </button>
          )}
        </div>

        {!editingAccount ? (
          <>
            {[
              { label: 'Email', value: user?.email || '—' },
              { label: 'Phone', value: user?.phone || '—' },
            ].map(item => (
              <div key={item.label} className="flex justify-between py-3" style={{ borderBottom: '1px solid rgba(26,23,20,0.04)' }}>
                <span className="text-sm" style={{ color: '#9e9089' }}>{item.label}</span>
                <span className="text-sm font-semibold" style={{ color: '#1a1714' }}>{item.value}</span>
              </div>
            ))}
            {saveOk && <p className="text-xs mt-3 text-center font-medium" style={{ color: '#34d399' }}>✓ Account updated successfully</p>}
          </>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: '#9e9089' }}>Email</label>
              <input
                type="email" value={editEmail}
                onChange={e => { setEditEmail(e.target.value); setSaveError('') }}
                className="input-field text-sm"
                style={{ padding: '10px 12px' }}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: '#9e9089' }}>Phone</label>
              <div className="flex">
                <div className="flex items-center px-3 text-sm font-semibold rounded-l-xl select-none"
                  style={{ background: 'rgba(26,23,20,0.06)', border: '1px solid #d6cfc6', borderRight: 'none', color: '#1a1714' }}>+975</div>
                <input
                  type="text" inputMode="numeric" maxLength={8}
                  value={editPhone.replace('+975','')}
                  onChange={e => { setSaveError(''); setEditPhone(e.target.value.replace(/\D/g,'').slice(0,8)) }}
                  className="flex-1 text-sm rounded-r-xl outline-none"
                  style={{ padding: '10px 12px', background: '#fff', border: '1px solid #d6cfc6', color: '#1a1714' }}
                  placeholder="17123456"
                />
              </div>
            </div>

            {saveError && <p className="text-xs" style={{ color: '#ef4444' }}>{saveError}</p>}

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setEditingAccount(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background: 'rgba(26,23,20,0.06)', color: '#5c5349', border: 'none', cursor: 'pointer' }}>
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEmail)) { setSaveError('Enter a valid email address'); return }
                  const phoneVal = editPhone.replace('+975', '')
                  if (phoneVal && phoneVal.length !== 8) { setSaveError('Phone must be 8 digits'); return }
                  const newData = { email: editEmail, phone: phoneVal ? `+975${phoneVal}` : user?.phone }
                  // Update session via hook
                  updateUser(newData)
                  // Also update the accounts list so login still works
                  const accounts = JSON.parse(localStorage.getItem('ascend_accounts') || '[]')
                  const idx = accounts.findIndex(a => a.indexNumber === user?.indexNumber)
                  if (idx >= 0) { accounts[idx] = { ...accounts[idx], ...newData }; localStorage.setItem('ascend_accounts', JSON.stringify(accounts)) }
                  setEditingAccount(false); setSaveOk(true)
                  setTimeout(() => setSaveOk(false), 3000)
                }}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background: '#7c3aed', color: '#fff', border: 'none', cursor: 'pointer' }}>
                Save
              </button>
            </div>
          </div>
        )}
      </div>


      {/* BHSEC Marks */}
      {markEntries.length > 0 && (
        <div className="card mb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold" style={{ color: '#1a1714' }}>BHSEC Results</h3>
            <span className="text-xs px-2 py-1 rounded-full font-medium" style={{ background: 'rgba(52,211,153,0.1)', color: '#34d399' }}>Auto-pulled · BHSEC</span>
          </div>
          <div className="grid grid-cols-3 gap-2 mb-4">
            {[
              { label: 'Aggregate', value: `${avg}%`, color: getColor(avg) },
              { label: 'Highest', value: `${Math.max(...vals)}%`, color: '#34d399' },
              { label: 'Lowest', value: `${Math.min(...vals)}%`, color: getColor(Math.min(...vals)) },
            ].map(s => (
              <div key={s.label} className="rounded-xl p-3 text-center" style={{ background: 'rgba(26,23,20,0.04)' }}>
                <div className="text-lg font-black" style={{ color: s.color }}>{s.value}</div>
                <div className="text-xs mt-0.5" style={{ color: '#9e9089' }}>{s.label}</div>
              </div>
            ))}
          </div>
          <div className="space-y-3">
            {markEntries.map(([subj, m]) => (
              <div key={subj}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm capitalize" style={{ color: '#5c5349' }}>{subj}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-1.5 py-0.5 rounded" style={{ background: `${getColor(m)}15`, color: getColor(m) }}>{getGrade(m)}</span>
                    <span className="text-sm font-bold" style={{ color: '#1a1714' }}>{m}%</span>
                  </div>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(26,23,20,0.06)' }}>
                  <div className="h-full rounded-full" style={{ width: `${m}%`, background: `linear-gradient(90deg, ${getColor(m)}80, ${getColor(m)})`, transition: 'width 0.5s' }}/>
                </div>
              </div>
            ))}
          </div>

          {/* SUPW Grade */}
          <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(26,23,20,0.06)' }}>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium" style={{ color: '#5c5349' }}>SUPW Grade</span>
                <p className="text-xs mt-0.5" style={{ color: '#9e9089' }}>Socially Useful Productive Work</p>
              </div>
              {student?.supw ? (
                <span className="text-xl font-black px-3 py-1 rounded-xl"
                  style={{
                    background: student.supw === 'A' ? 'rgba(52,211,153,0.12)' : student.supw === 'B' ? 'rgba(96,165,250,0.12)' : 'rgba(251,191,36,0.12)',
                    color: student.supw === 'A' ? '#34d399' : student.supw === 'B' ? '#60a5fa' : '#fbbf24',
                  }}>
                  {student.supw}
                </span>
              ) : (
                <span className="text-sm px-3 py-1 rounded-xl" style={{ background: 'rgba(26,23,20,0.05)', color: '#9e9089' }}>N/A</span>
              )}
            </div>
          </div>
        </div>
      )}

      <button onClick={handleLogout}
        className="w-full py-4 rounded-2xl font-semibold text-sm transition-all"
        style={{ color: '#ef4444', border: '1px solid rgba(248,113,113,0.25)' }}
        onMouseEnter={e => e.currentTarget.style.background='rgba(239,68,68,0.06)'}
        onMouseLeave={e => e.currentTarget.style.background='transparent'}>
        Sign Out
      </button>
    </div>
  )
}
