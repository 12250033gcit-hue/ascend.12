import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useNotifications } from '../hooks/useNotifications'
import logo from '../logo.png'

const NAV_LINKS = [
  { label: 'Home',            path: '/home' },
  { label: 'Colleges',        path: '/courses' },
  { label: 'Scholarships',    path: '/scholarships' },
  { label: 'My Applications', path: '/applications' },
  { label: 'My Favourites',   path: '/favourites' },
]

export default function TopNav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const { unreadCount } = useNotifications()
  const photoKey = user ? `ascend_photo_${user.indexNumber}` : null
  const [photo, setPhoto] = useState(() => photoKey ? localStorage.getItem(photoKey) || null : null)

  useEffect(() => {
    if (!photoKey) return
    setPhoto(localStorage.getItem(photoKey) || null)
    const onStorage = (e) => { if (e.key === photoKey) setPhoto(e.newValue) }
    const onCustom = () => setPhoto(localStorage.getItem(photoKey) || null)
    window.addEventListener('storage', onStorage)
    window.addEventListener('ascend-photo-update', onCustom)
    return () => { window.removeEventListener('storage', onStorage); window.removeEventListener('ascend-photo-update', onCustom) }
  }, [photoKey])

  if (!user) return null

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <nav
      className="hidden md:flex items-center justify-between px-6 py-3 sticky top-0 z-50"
      style={{
        background: 'rgba(247,244,239,0.88)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid #e8e3dc',
        boxShadow: '0 1px 12px rgba(26,23,20,0.06)',
      }}
    >
      {/* Logo */}
      <Link to="/home" className="flex items-center select-none">
        <img src={logo} alt="ASCEND" style={{ height: '72px', width: 'auto', objectFit: 'contain' }} />
      </Link>

      {/* Nav links */}
      <div className="flex items-center gap-1">
        {NAV_LINKS.map(link => {
          const active = pathname === link.path || pathname.startsWith(link.path + '/')
          return (
            <Link
              key={link.path}
              to={link.path}
              className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-150"
              style={{
                background: active ? 'rgba(26,23,20,0.08)' : 'transparent',
                color: active ? '#1a1714' : '#9e9089',
                border: active ? '1px solid #e8e3dc' : '1px solid transparent',
              }}
            >
              {link.label}
            </Link>
          )
        })}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Notification bell */}
        <button
          onClick={() => navigate('/notifications')}
          className="relative w-9 h-9 rounded-full flex items-center justify-center transition-all"
          style={{
            background: pathname === '/notifications' ? 'rgba(26,23,20,0.10)' : 'rgba(26,23,20,0.05)',
            border: '1px solid #e8e3dc',
          }}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#5c5349" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 rounded-full flex items-center justify-center text-[10px] font-bold px-1"
              style={{ background: '#ef4444', color: '#fff' }}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        <div className="relative">
          <button
            onClick={() => setDropdownOpen(o => !o)}
            className="flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-150"
            style={{ background: 'rgba(26,23,20,0.05)', border: '1px solid #e8e3dc' }}
          >
            <div className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: '#1a1714', color: '#f7f4ef' }}>
              {photo
                ? <img src={photo} alt="avatar" className="w-full h-full object-cover" />
                : (user.name?.charAt(0) || 'U')}
            </div>
            <span className="text-sm font-medium max-w-[100px] truncate" style={{ color: '#1a1714' }}>{user.name || 'Student'}</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" style={{ color: '#bab3a8' }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {dropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-52 rounded-2xl overflow-hidden"
              style={{
                background: '#ffffff',
                border: '1px solid #e8e3dc',
                boxShadow: '0 8px 32px rgba(26,23,20,0.12)',
              }}
            >
              <div className="px-4 py-3" style={{ borderBottom: '1px solid #e8e3dc' }}>
                <p className="text-sm font-semibold truncate" style={{ color: '#1a1714' }}>{user.name}</p>
                <p className="text-xs mt-0.5" style={{ color: '#bab3a8' }}>Index: {user.indexNumber}</p>
              </div>
              <button
                onClick={() => { navigate('/profile'); setDropdownOpen(false) }}
                className="w-full text-left px-4 py-3 text-sm transition-colors flex items-center gap-3"
                style={{ color: '#5c5349' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(26,23,20,0.04)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                My Profile
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 text-sm text-red-500 transition-colors flex items-center gap-3"
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(220,38,38,0.05)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
