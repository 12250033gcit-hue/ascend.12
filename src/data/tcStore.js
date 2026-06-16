/**
 * Test Center Store
 * Handles config, enrollment counts, and first-come-first-served auto-assignment
 * for GCIT, CST, and GCBS entrance exam centers.
 */

export const DEFAULT_CAPACITY = 150
export const ALL_TC = [
  'Sherubtse College',
  'GCBS',
  'GCIT',
  'CST',
  'JNEC',
  'CNR',
  'Paro College of Education',
  'Samtse College of Education',
]

const tcKey = (collegeId) => `ascend_tc_config_${collegeId}`

/**
 * Returns array of { name, capacity, enabled } for a college.
 * Auto-migrates old string[] format from previous version.
 */
export function getTCConfig(collegeId) {
  try {
    const raw = localStorage.getItem(tcKey(collegeId))
    if (!raw) {
      return ALL_TC.map(name => ({ name, capacity: DEFAULT_CAPACITY, enabled: true }))
    }
    const parsed = JSON.parse(raw)
    // Migrate old format: string[]
    if (parsed.length > 0 && typeof parsed[0] === 'string') {
      const migrated = ALL_TC.map(name => ({
        name,
        capacity: DEFAULT_CAPACITY,
        enabled: parsed.includes(name),
      }))
      localStorage.setItem(tcKey(collegeId), JSON.stringify(migrated))
      return migrated
    }
    // Ensure any newly added ALL_TC centers exist in config
    const nameSet = new Set(parsed.map(c => c.name))
    const extras = ALL_TC
      .filter(n => !nameSet.has(n))
      .map(name => ({ name, capacity: DEFAULT_CAPACITY, enabled: false }))
    return [...parsed, ...extras]
  } catch {
    return ALL_TC.map(name => ({ name, capacity: DEFAULT_CAPACITY, enabled: true }))
  }
}

/** Saves config and notifies listeners */
export function setTCConfig(collegeId, config) {
  localStorage.setItem(tcKey(collegeId), JSON.stringify(config))
  window.dispatchEvent(new CustomEvent('ascend-store-update'))
}

/**
 * Returns { centerName: count } of already-assigned applications for a college.
 * Only counts apps where testCenter is set (allocated or waitlisted-then-assigned).
 */
export function getTCEnrollment(collegeId) {
  try {
    const apps = JSON.parse(localStorage.getItem('ascend_applications') || '[]')
    const courses = JSON.parse(localStorage.getItem('ascend_store_courses') || '[]')
    const collegeCourseIds = new Set(
      courses.filter(c => c.collegeId === collegeId).map(c => c.id)
    )
    const counts = {}
    apps.forEach(app => {
      if (!app.testCenter) return
      const cid = app.courseId && typeof app.courseId === 'object'
        ? app.courseId.courseId
        : app.courseId
      if (!collegeCourseIds.has(cid)) return
      counts[app.testCenter] = (counts[app.testCenter] || 0) + 1
    })
    return counts
  } catch {
    return {}
  }
}

/**
 * Auto-assigns a test center based on prefs (first-come-first-served).
 * Returns { testCenter, testCenterStatus: 'allocated' }
 * or { testCenterStatus: 'waitlisted' } if all centers are at capacity.
 */
export function autoAssignTestCenter(collegeId, prefs) {
  const config  = getTCConfig(collegeId).filter(c => c.enabled !== false)
  const enrollment = getTCEnrollment(collegeId)

  // Try each preference in order
  for (const pref of prefs) {
    const center = config.find(c => c.name === pref)
    if (!center) continue
    const filled = enrollment[pref] || 0
    if (filled < (center.capacity || DEFAULT_CAPACITY)) {
      return { testCenter: pref, testCenterStatus: 'allocated' }
    }
  }

  // All preferences full — fall back to least-full enabled center with space
  const fallback = [...config]
    .filter(c => (enrollment[c.name] || 0) < (c.capacity || DEFAULT_CAPACITY))
    .sort((a, b) => (enrollment[a.name] || 0) - (enrollment[b.name] || 0))[0]

  if (fallback) {
    return { testCenter: fallback.name, testCenterStatus: 'allocated' }
  }

  // Every center is at capacity
  return { testCenterStatus: 'waitlisted' }
}
