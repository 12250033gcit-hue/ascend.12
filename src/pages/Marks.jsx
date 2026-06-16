import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { students } from '../data/mockData'

export default function Marks() {
  const { user } = useAuth()
  const [student, setStudent] = useState(null)

  useEffect(() => {
    if (user?.indexNumber) setStudent(students.find(s => s.indexNumber === user.indexNumber) || null)
  }, [user])

  if (!student) return (
    <div className="page-container text-center py-20">
      <div className="mb-4 flex justify-center"><svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 17V9m4 8V5m4 12v-4"/></svg></div>
      <p className="text-[#5c5349] font-medium">Marks not found</p>
      <p className="text-[#9e9089] text-sm mt-2">Your index number ({user?.indexNumber}) was not found in the BCSEA database.</p>
    </div>
  )

  const marks = student.marks
  const subjects = Object.keys(marks)
  const values = Object.values(marks)
  const avg = Math.round(values.reduce((a, b) => a + b, 0) / values.length)
  const highest = Math.max(...values)
  const lowest = Math.min(...values)

  const getColor = m => m >= 70 ? '#34d399' : m >= 55 ? '#5c5349' : m >= 45 ? '#fbbf24' : '#f87171'
  const getGrade = m => m >= 70 ? 'A' : m >= 55 ? 'B' : m >= 45 ? 'C' : m >= 35 ? 'D' : 'F'

  return (
    <div className="page-container">
      <div className="mb-6">
        <h1 className="section-title text-2xl">My BHSEC Results</h1>
        <p className="section-subtitle">{student.name} · Index {student.indexNumber}</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Aggregate', value: `${avg}%`, color: getColor(avg) },
          { label: 'Highest', value: `${highest}%`, color: '#34d399' },
          { label: 'Lowest', value: `${lowest}%`, color: getColor(lowest) },
        ].map(s => (
          <div key={s.label} className="stat-card text-center">
            <div className="text-2xl font-black" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-[#5c5349]">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Stream & college */}
      <div className="card mb-6">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-[#5c5349] text-xs mb-1">Stream</p>
            <p className="text-[#1a1714] font-semibold">{student.stream}</p>
          </div>
          <div className="text-right">
            <p className="text-[#5c5349] text-xs mb-1">School</p>
            <p className="text-[#1a1714] font-semibold">{student.college}</p>
          </div>
        </div>
      </div>

      {/* Subject marks */}
      <div className="card">
        <h2 className="text-[#1a1714] font-bold mb-4">Subject-wise Results</h2>
        <div className="space-y-3">
          {subjects.map(subj => {
            const m = marks[subj]
            const pct = m
            const color = getColor(m)
            return (
              <div key={subj}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[#5c5349] text-sm capitalize">{subj}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: `${color}15`, color }}>{getGrade(m)}</span>
                    <span className="text-[#1a1714] font-bold text-sm">{m}%</span>
                  </div>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(26,23,20,0.05)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}80, ${color})` }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        {/* Grade legend */}
        <div className="mt-5 pt-4 flex flex-wrap gap-3" style={{ borderTop: '1px solid rgba(26,23,20,0.04)' }}>
          {[['A', '≥70%', '#34d399'], ['B', '55–69%', '#5c5349'], ['C', '45–54%', '#fbbf24'], ['D', '35–44%', '#fb923c'], ['F', '<35%', '#f87171']].map(([g, r, c]) => (
            <span key={g} className="flex items-center gap-1 text-xs">
              <span className="font-bold" style={{ color: c }}>{g}</span>
              <span className="text-[#9e9089]">{r}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
