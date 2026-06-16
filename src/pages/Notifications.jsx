import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotifications } from '../hooks/useNotifications'

const TYPE_COLORS = {
  deadline:  { bg: 'rgba(239,68,68,0.10)',   border: 'rgba(239,68,68,0.20)',   icon: 'rgba(239,68,68,0.15)',   dot: '#ef4444' },
  admission: { bg: 'rgba(99,102,241,0.08)',  border: 'rgba(99,102,241,0.18)',  icon: 'rgba(99,102,241,0.12)',  dot: '#6366f1' },
  application:{ bg: 'rgba(14,165,233,0.07)', border: 'rgba(14,165,233,0.15)', icon: 'rgba(14,165,233,0.12)',  dot: '#0ea5e9' },
  status:    { bg: 'rgba(52,211,153,0.07)',  border: 'rgba(52,211,153,0.15)',  icon: 'rgba(52,211,153,0.12)',  dot: '#34d399' },
  system:    { bg: 'rgba(26,23,20,0.04)',    border: 'rgba(26,23,20,0.06)',    icon: 'rgba(26,23,20,0.07)',    dot: '#9e9089' },
  tip:       { bg: 'rgba(251,191,36,0.08)',  border: 'rgba(251,191,36,0.18)',  icon: 'rgba(251,191,36,0.15)', dot: '#f59e0b' },
}

export default function Notifications() {
  const navigate = useNavigate()
  const { notifications, unreadCount, read, markAllRead, markRead } = useNotifications()

  // Mark all read when page is visited
  useEffect(() => {
    const t = setTimeout(markAllRead, 1500)
    return () => clearTimeout(t)
  }, [markAllRead])

  const groups = [
    { label: 'Application Updates',     icon: 'clipboard', items: notifications.filter(n => n.type === 'status') },
    { label: 'Scholarship Deadlines',   icon: 'diploma',    items: notifications.filter(n => n.type === 'deadline') },
    { label: 'College Admission Dates', icon: 'building',   items: notifications.filter(n => n.type === 'admission') },
    { label: 'General',                 icon: 'bell',       items: notifications.filter(n => n.type === 'system' || n.type === 'tip') },
  ].filter(g => g.items.length > 0)

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="section-title text-2xl">Notifications</h1>
          <p className="section-subtitle">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="text-xs font-semibold px-3 py-1.5 rounded-full transition-all"
            style={{ background: 'rgba(26,23,20,0.06)', color: '#5c5349', border: '1px solid #e8e3dc' }}
          >
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-16" style={{ color: '#9e9089' }}>
          <div className="mb-3 flex justify-center"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></div>
          <p className="font-semibold text-[#1a1714]">No notifications yet</p>
          <p className="text-sm mt-1">We'll notify you about deadlines and application updates.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map(group => (
            <div key={group.label}>
              <div className="flex items-center gap-2 mb-3">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {group.icon === 'clipboard' && <><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6m-6 4h4"/></>}
                  {group.icon === 'diploma'   && <><path d="M22 10v6M2 10l10-5 10 5-10 5-10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></>}
                  {group.icon === 'building'  && <><path d="M3 21h18M3 7l9-4 9 4M6 21V7m12 14V7M9 21v-4h6v4"/></>}
                  {group.icon === 'bell'      && <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></>}
                </svg>
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#9e9089' }}>
                  {group.label}
                </p>
                {group.items.some(n => n.urgent) && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>
                    {group.items.filter(n => n.urgent).length} urgent
                  </span>
                )}
              </div>
              <div className="space-y-2">
                {group.items.map(n => {
                  const c = TYPE_COLORS[n.type] || TYPE_COLORS.system
                  return (
                    <div key={n.id} onClick={() => markRead(n.id)}
                      className="rounded-xl p-4 cursor-pointer transition-all"
                      style={{ background: c.bg, border: `1px solid ${c.border}`, opacity: read.has(n.id) ? 0.7 : 1 }}>
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0"
                          style={{
                            width: 40, height: 40, borderRadius: 10,
                            background: n.logoSrc ? '#fff' : c.icon,
                            border: n.logoSrc ? '1px solid #ece6dc' : 'none',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            padding: n.logoSrc ? 5 : 0,
                            boxShadow: n.logoSrc ? '0 1px 4px rgba(26,23,20,0.08)' : 'none',
                          }}>
                          {n.logoSrc ? (
                            <img
                              src={n.logoSrc}
                              alt=""
                              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                              onError={e => {
                                e.currentTarget.style.display = 'none'
                                e.currentTarget.parentElement.style.background = c.icon
                                e.currentTarget.parentElement.style.border = 'none'
                                e.currentTarget.parentElement.innerHTML = `<span style="width:8px;height:8px;border-radius:50%;background:${c.dot};display:inline-block"></span>`
                              }}
                            />
                          ) : (
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: c.dot, display: 'inline-block' }} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold" style={{ color: '#1a1714' }}>{n.title}</p>
                          <p className="text-xs mt-1 leading-relaxed" style={{ color: '#5c5349' }}>{n.body}</p>
                          <p className="text-xs mt-1.5 font-medium" style={{ color: '#9e9089' }}>{n.time}</p>
                        </div>
                        {!read.has(n.id) && (
                          <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: c.dot }} />
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
