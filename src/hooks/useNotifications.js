import { useState, useMemo, useCallback, useEffect } from 'react'
import { useAuth } from './useAuth'
import { useStore } from '../data/useStore'
import { getDaysUntil, getAdmissionStatus } from '../data/mockData'

const READ_KEY = idx => `ascend_notif_read_${idx}`

function getReadIds(indexNumber) {
  if (!indexNumber) return new Set()
  try { return new Set(JSON.parse(localStorage.getItem(READ_KEY(indexNumber)) || '[]')) }
  catch { return new Set() }
}

function getApplications(indexNumber) {
  if (!indexNumber) return []
  try {
    const all = JSON.parse(localStorage.getItem('ascend_applications') || '[]')
    return all.filter(a => a.indexNumber === indexNumber)
  } catch { return [] }
}

export function useNotifications() {
  const { user } = useAuth()
  const { scholarships, colleges } = useStore()
  const [read, setRead] = useState(() => getReadIds(user?.indexNumber))
  const [apps, setApps] = useState(() => getApplications(user?.indexNumber))

  // Re-sync apps when applications change
  useEffect(() => {
    const sync = () => setApps(getApplications(user?.indexNumber))
    window.addEventListener('ascend-applications-update', sync)
    return () => window.removeEventListener('ascend-applications-update', sync)
  }, [user?.indexNumber])

  const notifications = useMemo(() => {
    const notifs = []
    const firstName = user?.name?.split(' ')[0] || 'there'

    // 1. Welcome (always)
    notifs.push({
      id: 'welcome',
      type: 'system',
      icon: 'party',
      title: 'Welcome to ASCEND!',
      body: `Hi ${firstName}! Your account is ready. Browse eligible courses and scholarships tailored to your results.`,
      time: 'System',
      createdAt: 0,
    })


    // 3. Application status change notifications (status updates only, not submission)
    apps.forEach(app => {
      if (!app.status || app.status === 'Submitted') return
      const ts = parseInt(app.id?.replace('APP-', '') || '0')
      const label = app.courseName || app.scholarshipName || app.courseId || 'Programme'
      notifs.push({
        id: `status-${app.id}`,
        type: 'status',
        icon: app.status === 'Accepted' ? 'check' : app.status === 'Rejected' ? 'xcircle' : 'refresh',
        title: `Application ${app.status}`,
        body: `Your application for ${label} has been updated to "${app.status}".`,
        time: app.submittedAt || 'Recently',
        createdAt: ts + 1,
        link: '/applications',
      })
    })

    // 4. Scholarship deadline warnings (≤ 30 days)
    scholarships
      .map(s => ({ ...s, days: getDaysUntil(s.deadline) }))
      .filter(s => s.days >= 0 && s.days <= 30)
      .forEach(s => {
        notifs.push({
          id: `deadline-${s.id}`,
          type: 'deadline',
          icon: 'diploma',
          logoSrc: s.logoImg || null,
          scholarshipName: s.name,
          title: s.days === 0
            ? `${s.name} — Deadline Today!`
            : s.days <= 7
            ? `${s.name} — Closing in ${s.days}d!`
            : `${s.name} — ${s.days}d left`,
          body: `${s.provider} scholarship closes on ${s.deadline}. Don't miss your chance to apply.`,
          time: s.days === 0 ? 'Today' : `${s.days}d left`,
          createdAt: Date.now() - s.days * 86_400_000,
          link: '/scholarships',
          urgent: s.days <= 7,
        })
      })

    // 5. College admission deadline reminders
    colleges.forEach(college => {
      if (!college.admissionDeadline) return
      const adm = getAdmissionStatus(college.admissionDeadline)
      if (!adm) return
      const logoSrc = `/assets/${college.id}.png`

      if (adm.closed) {
        if (adm.days >= -7) {
          notifs.push({
            id: `admission-closed-${college.id}`,
            type: 'admission',
            icon: 'lock',
            logoSrc,
            collegeName: college.shortName || college.name,
            title: `${college.shortName || college.name} — Admissions Closed`,
            body: `The admission deadline for ${college.name} was ${college.admissionDeadline}. Applications are no longer accepted for this intake.`,
            time: 'Closed',
            createdAt: Date.now() + adm.days * 86_400_000,
            link: '/courses',
          })
        }
      } else if (adm.days <= 30) {
        notifs.push({
          id: `admission-${college.id}`,
          type: 'admission',
          icon: 'building',
          logoSrc,
          collegeName: college.shortName || college.name,
          title: adm.days <= 7
            ? `${college.shortName || college.name} — Closing in ${adm.days}d!`
            : `${college.shortName || college.name} — ${adm.label} to Apply`,
          body: `Admission deadline for ${college.name} is ${college.admissionDeadline}. Submit your application before it closes.`,
          time: adm.label,
          createdAt: Date.now() - adm.days * 86_400_000,
          link: '/courses',
          urgent: adm.days <= 7,
        })
      }
    })

    // Sort: urgent first, then newest
    return notifs.sort((a, b) => {
      if (a.urgent && !b.urgent) return -1
      if (!a.urgent && b.urgent) return 1
      return b.createdAt - a.createdAt
    })
  }, [user, apps, scholarships, colleges])

  const unreadCount = useMemo(
    () => notifications.filter(n => !read.has(n.id)).length,
    [notifications, read]
  )

  const markAllRead = useCallback(() => {
    if (!user?.indexNumber) return
    const ids = notifications.map(n => n.id)
    localStorage.setItem(READ_KEY(user.indexNumber), JSON.stringify(ids))
    setRead(new Set(ids))
  }, [notifications, user?.indexNumber])

  const markRead = useCallback((id) => {
    if (!user?.indexNumber) return
    setRead(prev => {
      const next = new Set(prev)
      next.add(id)
      localStorage.setItem(READ_KEY(user.indexNumber), JSON.stringify([...next]))
      return next
    })
  }, [user?.indexNumber])

  return { notifications, unreadCount, read, markAllRead, markRead }
}
