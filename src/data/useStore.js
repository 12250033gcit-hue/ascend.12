import { useState, useEffect } from 'react'
import { getColleges, getCourses, getScholarships } from './store'

/**
 * React hook that returns live store data and re-renders on any admin change.
 * Usage: const { colleges, courses, scholarships } = useStore()
 */
export function useStore() {
  const [data, setData] = useState(() => ({
    colleges:     getColleges(),
    courses:      getCourses(),
    scholarships: getScholarships(),
  }))

  useEffect(() => {
    const refresh = () => setData({
      colleges:     getColleges(),
      courses:      getCourses(),
      scholarships: getScholarships(),
    })

    // Same-tab: custom event fired by store CRUD functions
    window.addEventListener('ascend-store-update', refresh)

    // Cross-tab: native storage event fires in all OTHER tabs when localStorage changes
    const onStorage = (e) => {
      if (e.key && (
        e.key === 'ascend_store_colleges' ||
        e.key === 'ascend_store_courses'  ||
        e.key === 'ascend_store_scholarships' ||
        e.key === 'ascend_admin_accounts' ||
        e.key.startsWith('ascend_portal_') ||
        e.key.startsWith('ascend_results_declared_')
      )) refresh()
    }
    window.addEventListener('storage', onStorage)

    return () => {
      window.removeEventListener('ascend-store-update', refresh)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  return data
}
