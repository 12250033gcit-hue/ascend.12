/**
 * ASCEND Shared Data Store
 * Single source of truth backed by localStorage.
 * All pages (student, admin, superadmin) read/write here.
 * Admin changes automatically appear on the student side.
 */
import { colleges as defaultColleges, courses as defaultCourses, scholarships as defaultScholarships } from './mockData'

const KEYS = {
  colleges:     'ascend_store_colleges',
  courses:      'ascend_store_courses',
  scholarships: 'ascend_store_scholarships',
  admins:       'ascend_admin_accounts',
}

// Default admin accounts (seeded once; after that Super Admin manages them)
const defaultAdmins = [
  { id: 'admin-gcit',       email: 'admin@gcit.edu.bt',      password: 'Admin@gcit123',      college: 'gcit',      name: 'GCIT Admin',      fullName: 'Gyalpozhing College of IT' },
  { id: 'admin-sherubtse',  email: 'admin@sherubtse.edu.bt', password: 'Admin@sherubtse123', college: 'sherubtse', name: 'Sherubtse Admin', fullName: 'Sherubtse College' },
  { id: 'admin-gcbs',       email: 'admin@gcbs.edu.bt',      password: 'Admin@gcbs123',      college: 'gcbs',      name: 'GCBS Admin',      fullName: 'Gedu College of Business Studies' },
  { id: 'admin-cst',        email: 'admin@cst.edu.bt',       password: 'Admin@cst123',       college: 'cst',       name: 'CST Admin',       fullName: 'College of Science and Technology' },
]

/** Call once at app startup (main.jsx). Seeds localStorage from mockData if empty.
 *  Also injects any scholarships from mockData that are missing from the stored list
 *  (so new scholarships added to mockData appear for existing users automatically). */
export function initStore() {

  // One-time cleanup: remove stale scholarship test applications
  // Bump version string if you need to run cleanup again
  const SCHOL_CLEANUP_V = 'ascend_schol_cleanup_v1'
  if (!localStorage.getItem(SCHOL_CLEANUP_V)) {
    try {
      const all = JSON.parse(localStorage.getItem('ascend_applications') || '[]')
      const cleaned = all.filter(a => !a.scholarshipId)
      localStorage.setItem('ascend_applications', JSON.stringify(cleaned))
    } catch {}
    localStorage.setItem(SCHOL_CLEANUP_V, 'true')
  }

  // Seed admins once per version — never re-add deleted accounts
  // Bump the version string when new default admins are added to the code
  const ADMIN_SEED_VERSION = 'ascend_admin_seeded_v3'
  if (!localStorage.getItem(ADMIN_SEED_VERSION)) {
    if (!localStorage.getItem(KEYS.admins)) {
      localStorage.setItem(KEYS.admins, JSON.stringify(defaultAdmins))
    } else {
      const stored = JSON.parse(localStorage.getItem(KEYS.admins) || '[]')
      const storedIds = new Set(stored.map(a => a.id))
      const missing = defaultAdmins.filter(a => !storedIds.has(a.id))
      if (missing.length) localStorage.setItem(KEYS.admins, JSON.stringify([...stored, ...missing]))
    }
    localStorage.setItem(ADMIN_SEED_VERSION, 'true')
  }
  // After the seed flag is set, admin list is fully owned by Super Admin — no automatic changes
  // Always sync college identity fields (name, location, etc.) from mockData
  // Remove any colleges with auto-generated IDs (col-xxxxx) — these were added via old Super Admin UI
  if (!localStorage.getItem(KEYS.colleges)) {
    localStorage.setItem(KEYS.colleges, JSON.stringify(defaultColleges))
  } else {
    const storedCols = JSON.parse(localStorage.getItem(KEYS.colleges) || '[]')
    // Strip out any colleges with auto-generated IDs (col-xxxxx pattern)
    const cleanedCols = storedCols.filter(c => !c.id.startsWith('col-'))
    const defaultColMap = Object.fromEntries(defaultColleges.map(c => [c.id, c]))
    const COLLEGE_SYNC = ['name', 'shortName', 'location', 'logo', 'website', 'description', 'established', 'admissionDeadline']
    const mergedCols = cleanedCols.map(c => {
      const def = defaultColMap[c.id]
      if (!def) return c
      const synced = { ...c }
      COLLEGE_SYNC.forEach(f => { if (def[f] !== undefined) synced[f] = def[f] })
      return synced
    })
    const storedColIds = new Set(cleanedCols.map(c => c.id))
    const missingCols = defaultColleges.filter(c => !storedColIds.has(c.id))
    localStorage.setItem(KEYS.colleges, JSON.stringify([...mergedCols, ...missingCols]))
  }
  // Always sync courses — only keep courses whose ID exists in mockData (removes ALL extras)
  {
    const storedCourses = JSON.parse(localStorage.getItem(KEYS.courses) || '[]')
    const defaultCourseMap = Object.fromEntries(defaultCourses.map(c => [c.id, c]))
    const validCourseIds = new Set(defaultCourses.map(c => c.id))
    // Filter to only known course IDs — removes orphans, admin-added extras, anything not in mockData
    const cleanedCourses = storedCourses.filter(c => validCourseIds.has(c.id))
    // Sync structural fields only; preserve admin-managed: name, fee, duration, description, seats, eligibility
    const COURSE_SYNC = ['collegeId', 'category', 'highlights']
    const mergedCourses = cleanedCourses.map(c => {
      const def = defaultCourseMap[c.id]
      if (!def) return c
      const synced = { ...c }
      COURSE_SYNC.forEach(f => { if (def[f] !== undefined) synced[f] = def[f] })
      return synced
    })
    const storedCourseIds = new Set(cleanedCourses.map(c => c.id))
    const missingCourses = defaultCourses.filter(c => !storedCourseIds.has(c.id))
    localStorage.setItem(KEYS.courses, JSON.stringify([...mergedCourses, ...missingCourses]))
  }
  // Always sync scholarships — only keep scholarships whose ID exists in mockData (removes ALL extras)
  {
    const stored = JSON.parse(localStorage.getItem(KEYS.scholarships) || '[]')
    const defaultMap = Object.fromEntries(defaultScholarships.map(s => [s.id, s]))
    const validScholarshipIds = new Set(defaultScholarships.map(s => s.id))
    // Filter to only known scholarship IDs
    const cleaned = stored.filter(s => validScholarshipIds.has(s.id))
    // Sync identity fields; preserve admin-managed: status, deadline, nextCycle, amount, description
    const SYNC_FIELDS = ['logo', 'logoImg', 'tiers', 'color', 'established', 'benefits', 'documents', 'minAggregate', 'name', 'provider', 'eligibility', 'deadline', 'status', 'nextCycle']
    const merged = cleaned.map(s => {
      const def = defaultMap[s.id]
      if (!def) return s
      const synced = { ...s }
      SYNC_FIELDS.forEach(f => { if (def[f] !== undefined) synced[f] = def[f] })
      return synced
    })
    const cleanedIds = new Set(cleaned.map(s => s.id))
    const missing = defaultScholarships.filter(s => !cleanedIds.has(s.id))
    localStorage.setItem(KEYS.scholarships, JSON.stringify([...merged, ...missing]))
  }
}

/** Dispatch so all open tabs / hooks know data changed */
const notify = () => window.dispatchEvent(new CustomEvent('ascend-store-update'))

/* ── Admin accounts ── */
export const getAdmins    = () => JSON.parse(localStorage.getItem(KEYS.admins) || '[]')
export const setAdmins    = (data) => { localStorage.setItem(KEYS.admins, JSON.stringify(data)); notify() }
export const addAdmin     = (a)    => setAdmins([...getAdmins(), a])
export const removeAdmin  = (id)   => setAdmins(getAdmins().filter(a => a.id !== id))

/* ── Getters ── */
export const getColleges     = () => JSON.parse(localStorage.getItem(KEYS.colleges)     || '[]')
export const getCourses      = () => JSON.parse(localStorage.getItem(KEYS.courses)      || '[]')
export const getScholarships = () => JSON.parse(localStorage.getItem(KEYS.scholarships) || '[]')

/* ── Setters ── */
export function setColleges(data)     { localStorage.setItem(KEYS.colleges,     JSON.stringify(data));     notify() }
export function setCourses(data)      { localStorage.setItem(KEYS.courses,      JSON.stringify(data));     notify() }
export function setScholarships(data) { localStorage.setItem(KEYS.scholarships, JSON.stringify(data));     notify() }

/* ── College CRUD ── */
export const addCollege    = (col)  => setColleges([...getColleges(), col])
export const updateCollege = (col)  => setColleges(getColleges().map(c => c.id === col.id ? col : c))
export const removeCollege = (id)   => { setColleges(getColleges().filter(c => c.id !== id)); setCourses(getCourses().filter(c => c.collegeId !== id)) }

/* ── Course CRUD ── */
export const addCourse    = (crs)  => setCourses([...getCourses(), crs])
export const updateCourse = (crs)  => setCourses(getCourses().map(c => c.id === crs.id ? crs : c))
export const removeCourse = (id)   => setCourses(getCourses().filter(c => c.id !== id))

/* ── Scholarship CRUD ── */
export const addScholarship    = (s)  => setScholarships([...getScholarships(), s])
export const updateScholarship = (s)  => setScholarships(getScholarships().map(x => x.id === s.id ? s : x))
export const removeScholarship = (id) => setScholarships(getScholarships().filter(s => s.id !== id))

/** React hook — re-renders component whenever store updates */
// useStore hook is in ./useStore.js — import from there directly
