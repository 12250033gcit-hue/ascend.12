import { useState, useCallback } from 'react'
import { useAuth } from './useAuth'

const KEY = (idx) => `ascend_fav_courses_${idx}`

function load(indexNumber) {
  if (!indexNumber) return []
  try { return JSON.parse(localStorage.getItem(KEY(indexNumber)) || '[]') }
  catch { return [] }
}

export function useFavourites() {
  const { user } = useAuth()
  const [favIds, setFavIds] = useState(() => load(user?.indexNumber))

  const isFav = useCallback((courseId) => favIds.includes(courseId), [favIds])

  const toggle = useCallback((courseId) => {
    if (!user?.indexNumber) return
    setFavIds(prev => {
      const next = prev.includes(courseId)
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
      localStorage.setItem(KEY(user.indexNumber), JSON.stringify(next))
      return next
    })
  }, [user?.indexNumber])

  return { favIds, isFav, toggle, count: favIds.length }
}
