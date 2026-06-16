const APPS_KEY = 'ascend_applications'

export const getAppsRaw = () => {
  try { return JSON.parse(localStorage.getItem(APPS_KEY) || '[]') } catch { return [] }
}

const saveAppsRaw = (apps) => {
  localStorage.setItem(APPS_KEY, JSON.stringify(apps))
  window.dispatchEvent(new Event('ascend-applications-update'))
}

// Handle legacy apps where courseId was stored as an object (v21 bug)
const resolveCourseId = (app) =>
  app.courseId && typeof app.courseId === 'object' ? app.courseId.courseId : app.courseId

export function getMeritList(courseId) {
  return getAppsRaw()
    .filter(a => resolveCourseId(a) === courseId && a.meritStatus !== 'declined' && a.status !== 'Rejected')
    .sort((a, b) => (b.aggregate || 0) - (a.aggregate || 0))
}

export function getMeritRank(appId, courseId) {
  const idx = getMeritList(courseId).findIndex(a => a.id === appId)
  return idx === -1 ? null : idx + 1
}

export function acceptMeritOffer(appId) {
  saveAppsRaw(getAppsRaw().map(a => a.id === appId ? { ...a, meritStatus: 'accepted', status: 'Approved' } : a))
}

export function declineMeritOffer(appId) {
  saveAppsRaw(getAppsRaw().map(a => a.id === appId ? { ...a, meritStatus: 'declined', status: 'Rejected' } : a))
}
