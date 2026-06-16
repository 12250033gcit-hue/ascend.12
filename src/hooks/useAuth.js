import { useState, useEffect } from 'react'

const STORAGE_KEY       = 'ascend_user'
const ACCOUNTS_KEY      = 'ascend_accounts'
const APPLICATIONS_KEY  = 'ascend_applications'

// Handle legacy apps where courseId was stored as an object (v21 bug)
const resolveCourseId = (app) =>
  app.courseId && typeof app.courseId === 'object' ? app.courseId.courseId : app.courseId

export function useAuth() {
  const [user, setUser] = useState(() => {
    try {
      const s = localStorage.getItem(STORAGE_KEY)
      return s ? JSON.parse(s) : null
    } catch { return null }
  })

  const register = ({ name, phone, indexNumber, email, password }) => {
    const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]')
    if (accounts.find(a => a.email === email))
      throw new Error('An account with this email already exists.')
    if (accounts.find(a => a.indexNumber === indexNumber))
      throw new Error('An account with this index number already exists. Please sign in instead.')
    if (phone && accounts.find(a => a.phone && a.phone === phone))
      throw new Error('An account with this phone number already exists. Please sign in instead.')
    const account = { email, password, name, phone, indexNumber }
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, account]))
    const userData = { name, phone, indexNumber, email, loginTime: new Date().toISOString() }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
    setUser(userData)
  }

  const loginWithCredentials = (email, password) => {
    const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]')
    const account = accounts.find(a => a.email === email && a.password === password)
    if (!account) throw new Error('Incorrect email or password.')
    const userData = { name: account.name, phone: account.phone, indexNumber: account.indexNumber, email, loginTime: new Date().toISOString() }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
    setUser(userData)
  }

  const login = (userData) => {
    const fullUser = { ...userData, loginTime: new Date().toISOString() }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fullUser))
    setUser(fullUser)
  }

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  const updateUser = (updates) => {
    const updated = { ...user, ...updates }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    setUser(updated)
  }

  return { user, login, register, loginWithCredentials, logout, updateUser }
}

export function useApplications(indexNumber) {
  // Load only this user's applications; admins pass no indexNumber and get all
  const allApps = () => {
    try { return JSON.parse(localStorage.getItem(APPLICATIONS_KEY) || '[]') } catch { return [] }
  }

  const [applications, setApplications] = useState(() =>
    indexNumber ? allApps().filter(a => a.indexNumber === indexNumber) : allApps()
  )

  const refresh = () => {
    setApplications(indexNumber ? allApps().filter(a => a.indexNumber === indexNumber) : allApps())
  }

  useEffect(() => {
    // Same-tab: custom event fired after submitApplication / withdrawApplication
    window.addEventListener('ascend-applications-update', refresh)

    // Cross-tab: Admin approves/rejects in Tab A → client sees it in Tab B
    const onStorage = (e) => {
      if (e.key === APPLICATIONS_KEY) refresh()
    }
    window.addEventListener('storage', onStorage)

    return () => {
      window.removeEventListener('ascend-applications-update', refresh)
      window.removeEventListener('storage', onStorage)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indexNumber])

  const submitApplication = (courseId, data) => {
    const app = {
      id: `APP-${Date.now()}`,
      courseId,
      indexNumber: indexNumber || null,
      submittedAt: new Date().toLocaleDateString('en-BT'),
      status: 'Submitted',
      ...data,
    }
    const all = allApps()
    const updated = [...all, app]
    localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(updated))
    window.dispatchEvent(new Event('ascend-applications-update'))
    setApplications(indexNumber ? updated.filter(a => a.indexNumber === indexNumber) : updated)
    return app
  }

  // Fix: resolve legacy courseId (object) before comparing
  const hasApplied = (id) =>
    applications.some(a => resolveCourseId(a) === id || a.scholarshipId === id)

  const getApplication     = (id)    => applications.find(a => resolveCourseId(a) === id || a.scholarshipId === id)
  const getApplicationById = (appId) => allApps().find(a => a.id === appId)

  const withdrawApplication = (appId) => {
    const updated = allApps().filter(a => a.id !== appId)
    localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(updated))
    window.dispatchEvent(new Event('ascend-applications-update'))
    setApplications(indexNumber ? updated.filter(a => a.indexNumber === indexNumber) : updated)
  }

  return { applications, submitApplication, hasApplied, getApplication, getApplicationById, withdrawApplication, refresh }
}
