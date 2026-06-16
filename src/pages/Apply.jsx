import React, { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth, useApplications } from '../hooks/useAuth'
import { useStore } from '../data/useStore'
import { getMeritRank, getMeritList, getAppsRaw } from '../data/meritStore'
import { getTCConfig, getTCEnrollment, autoAssignTestCenter } from '../data/tcStore'

const getSteps = (collegeId) => {
  if (collegeId === 'gcit' || collegeId === 'cst' || collegeId === 'gcbs') {
    return [
      { num: 1, label: 'Personal Info', icon: 'person' },
      { num: 2, label: 'Documents',     icon: 'document' },
      { num: 3, label: 'Test Center',   icon: 'pin' },
      { num: 4, label: 'Review',        icon: 'check' },
    ]
  }
  return [
    { num: 1, label: 'Personal Info', icon: 'person' },
    { num: 2, label: 'Documents',     icon: 'document' },
    { num: 3, label: 'Review',        icon: 'check' },
  ]
}

const DOCS = [
  { id: 'bcsea', label: 'BHSEC Marksheet', desc: 'Official BCSEA result slip' },
  { id: 'cid', label: 'Citizenship ID (CID)', desc: 'Clear copy of both sides' },
  { id: 'photo', label: 'Passport Photo', desc: 'White background, recent' },
  { id: 'noc', label: 'NOC from School', desc: 'No Objection Certificate' },
  { id: 'medical', label: 'Medical Certificate', desc: 'From a registered hospital' },
]

function Step1({ user, data, onChange, onNext }) {
  const [errors, setErrors] = useState({})

  const validate = () => {
    const errs = {}
    if (!data.parentName?.trim()) errs.parentName = 'Required'
    if (!data.parentPhone?.trim() || data.parentPhone.replace(/\D/g, '').length !== 8)
      errs.parentPhone = 'Enter a valid 8-digit Bhutan mobile number'
    if (!data.dzongkhag?.trim()) errs.dzongkhag = 'Required'
    if (!data.gewog?.trim()) errs.gewog = 'Required'
    if (!data.chiwog?.trim()) errs.chiwog = 'Required'
    return errs
  }

  const handleNext = () => {
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    onNext()
  }

  return (
    <div className="space-y-5">
      <div className="card">
        <h3 className="font-bold text-[#1a1714] mb-4">Pre-filled from BCSEA</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Full Name', value: user?.name },
            { label: 'Index No.', value: user?.indexNumber },
          ].map(item => (
            <div key={item.label} className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.05)' }}>
              <div className="text-[#5c5349] text-xs">{item.label}</div>
              <div className="text-[#1a1714] font-semibold text-sm mt-0.5 truncate">{item.value || '—'}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-green-400 flex items-center gap-1">
          Pre-filled from BCSEA database
        </p>
      </div>

      <div className="card">
        <h3 className="font-bold text-[#1a1714] mb-4">Additional Details</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-[#5c5349] text-sm font-medium mb-1.5">Parent / Guardian Name *</label>
            <input type="text" value={data.parentName || ''} onChange={e => onChange({ parentName: e.target.value })} placeholder="Full name" className="input-field" />
            {errors.parentName && <p className="text-red-400 text-xs mt-1">{errors.parentName}</p>}
          </div>
          <div>
            <label className="block text-[#5c5349] text-sm font-medium mb-1.5">Parent / Guardian Phone *</label>
            <div className="flex">
              <span className="flex items-center px-3 rounded-l-xl border border-r-0 text-sm font-semibold select-none flex-shrink-0"
                style={{ background: 'rgba(26,23,20,0.04)', borderColor: '#e8e3dc', color: '#5c5349' }}>
                +975
              </span>
              <input
                type="tel"
                value={data.parentPhone || ''}
                onChange={e => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 8)
                  onChange({ parentPhone: val })
                }}
                placeholder="17000000"
                maxLength={8}
                className="input-field flex-1"
                style={{ borderRadius: '0 12px 12px 0' }}
              />
            </div>
            {errors.parentPhone && <p className="text-red-400 text-xs mt-1">{errors.parentPhone}</p>}
          </div>
          <div>
            <label className="block text-[#5c5349] text-sm font-medium mb-1.5">Permanent Address *</label>
            <div className="space-y-2">
              <div>
                <input type="text" value={data.dzongkhag || ''} onChange={e => onChange({ dzongkhag: e.target.value })} placeholder="Dzongkhag" className="input-field" />
                {errors.dzongkhag && <p className="text-red-400 text-xs mt-1">{errors.dzongkhag}</p>}
              </div>
              <div>
                <input type="text" value={data.gewog || ''} onChange={e => onChange({ gewog: e.target.value })} placeholder="Gewog" className="input-field" />
                {errors.gewog && <p className="text-red-400 text-xs mt-1">{errors.gewog}</p>}
              </div>
              <div>
                <input type="text" value={data.chiwog || ''} onChange={e => onChange({ chiwog: e.target.value })} placeholder="Chiwog" className="input-field" />
                {errors.chiwog && <p className="text-red-400 text-xs mt-1">{errors.chiwog}</p>}
              </div>
            </div>
          </div>

        </div>
      </div>

      <button onClick={handleNext} className="btn-primary btn-full py-4">Continue to Documents</button>
    </div>
  )
}

function FileUploadField({ label, desc, accept, value, onChange }) {
  const inputRef = React.useRef(null)
  return (
    <div>
      <label className="block text-sm font-semibold mb-1" style={{ color: '#1a1714' }}>{label}</label>
      <p className="text-xs mb-2" style={{ color: '#9e9089' }}>{desc}</p>
      <div
        onClick={() => inputRef.current?.click()}
        className="w-full flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all"
        style={{
          background: value ? 'rgba(5,150,105,0.06)' : 'rgba(26,23,20,0.03)',
          border: value ? '1.5px dashed #059669' : '1.5px dashed #d6cfc6',
        }}
      >
        <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: value ? 'rgba(5,150,105,0.12)' : 'rgba(26,23,20,0.06)' }}>
          {value
            ? <svg className="w-5 h-5" fill="none" stroke="#059669" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
            : <svg className="w-5 h-5" fill="none" stroke="#9e9089" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
          }
        </div>
        <div className="flex-1 min-w-0">
          {value
            ? <><p className="text-sm font-semibold truncate" style={{ color: '#059669' }}>{value.name}</p><p className="text-xs" style={{ color: '#9e9089' }}>{(value.size/1024).toFixed(1)} KB · Uploaded</p></>
            : <><p className="text-sm font-medium" style={{ color: '#5c5349' }}>Tap to upload</p><p className="text-xs" style={{ color: '#9e9089' }}>PDF, JPG, PNG — max 5MB</p></>
          }
        </div>
        {value && <button type="button" onClick={e => { e.stopPropagation(); onChange(null) }}
          className="text-xs px-2 py-1 rounded-lg" style={{ background: 'rgba(239,68,68,0.08)', color: '#ef4444' }}>Remove</button>}
      </div>
      <input ref={inputRef} type="file" accept={accept} className="hidden"
        onChange={e => onChange(e.target.files?.[0] || null)} />
    </div>
  )
}

function Step2({ data, onChange, onNext, onBack, withTestCenter, isScholarship }) {
  const cidOk     = !!data.cidFile
  const stcOk     = !!data.stcFile
  const nocOk     = !isScholarship || !!data.nocFile
  const medicalOk = !isScholarship || !!data.medicalFile
  const allOk     = cidOk && stcOk && nocOk && medicalOk

  return (
    <div className="space-y-5">
      <div className="card">
        <h3 className="font-bold mb-1" style={{ color: '#1a1714' }}>Upload Documents</h3>
        <p className="text-sm mb-3" style={{ color: '#5c5349' }}>The following documents are required. Your academic records are auto-pulled from BHSEC database.</p>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 12, padding: '12px 14px', marginBottom: 20 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink:0, marginTop:1 }}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#92400e', marginBottom: 2 }}>Documents cannot be changed after upload</p>
            <p style={{ fontSize: '0.75rem', color: '#b45309', lineHeight: 1.5 }}>Please review each document carefully before adding it. Once a document is uploaded and the application is submitted, it cannot be replaced or edited.</p>
          </div>
        </div>

        <div className="space-y-5">
          <FileUploadField
            label="Citizenship ID (CID) — Soft Copy"
            desc="Clear scan/photo of both sides of your CID card"
            accept="image/*,.pdf"
            value={data.cidFile}
            onChange={v => onChange({ cidFile: v })}
          />
          <FileUploadField
            label="School Transfer Certificate (STC)"
            desc="Official transfer certificate issued by your school"
            accept="image/*,.pdf"
            value={data.stcFile}
            onChange={v => onChange({ stcFile: v })}
          />
          {isScholarship && (
            <>
              <FileUploadField
                label="No Objection Certificate (NOC) *"
                desc="NOC issued by your school or institution head"
                accept="image/*,.pdf"
                value={data.nocFile}
                onChange={v => onChange({ nocFile: v })}
              />
              <FileUploadField
                label="Medical Certificate *"
                desc="Certificate from a registered hospital or licensed doctor"
                accept="image/*,.pdf"
                value={data.medicalFile}
                onChange={v => onChange({ medicalFile: v })}
              />
            </>
          )}
        </div>

        <div className="mt-5 rounded-xl p-4" style={{ background: 'rgba(5,150,105,0.06)', border: '1px solid rgba(5,150,105,0.15)' }}>
          <p className="text-xs font-semibold mb-2" style={{ color: '#059669' }}>Auto-filled from BHSEC Database</p>
          <div className="space-y-1">
            {['BHSEC Marksheet', 'Stream & Subjects', 'Aggregate Score', 'School Name'].map(item => (
              <div key={item} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500"/>
                <span className="text-xs" style={{ color: '#5c5349' }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Self-finance willingness */}
      {!isScholarship && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: 'rgba(245,158,11,0.08)', borderBottom: '1px solid rgba(245,158,11,0.2)', padding: '10px 14px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <p style={{ fontSize: '0.75rem', color: '#92400e', lineHeight: 1.5 }}>
              <strong>Note:</strong> Your response has <strong>no effect</strong> on the scholarship selection process. It is for planning purposes only.
            </p>
          </div>
          <div style={{ padding: '14px' }}>
            <p className="text-sm font-semibold mb-3" style={{ color: '#1a1714' }}>
              If you do not receive a scholarship, are you willing to enrol under self-finance?
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              {[{ value: 'yes', label: 'Yes, I am willing' }, { value: 'no', label: 'No, I am not' }].map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ selfFinance: opt.value })}
                  style={{
                    flex: 1, padding: '10px 8px', borderRadius: 10, fontSize: '0.84rem', fontWeight: 600,
                    cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit',
                    background: data.selfFinance === opt.value
                      ? opt.value === 'yes' ? 'rgba(5,150,105,0.1)' : 'rgba(239,68,68,0.08)'
                      : 'rgba(26,23,20,0.03)',
                    border: data.selfFinance === opt.value
                      ? opt.value === 'yes' ? '2px solid #059669' : '2px solid #ef4444'
                      : '1.5px solid #e8e3dc',
                    color: data.selfFinance === opt.value
                      ? opt.value === 'yes' ? '#059669' : '#ef4444'
                      : '#5c5349',
                  }}
                >
                  {opt.value === 'yes' ? '✓ ' : '✗ '}{opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {!allOk && (
        <p className="text-xs text-center" style={{ color: '#f59e0b' }}>
          Upload all required documents before submitting. You can still preview the next steps.
        </p>
      )}

      <div className="flex gap-3">
        <button onClick={onBack} className="btn-secondary flex-1 py-4">Back</button>
        <button onClick={onNext} className="btn-primary flex-1 py-4">
          {withTestCenter ? 'Next: Select Test Center' : 'Review Application'}
        </button>
      </div>
    </div>
  )
}


function StepTestCenter({ data, onChange, onNext, onBack, collegeName, collegeId }) {
  const prefs = data.testCenterPrefs || []

  const config     = getTCConfig(collegeId)
  const enrollment = getTCEnrollment(collegeId)
  const available  = config.filter(c => c.enabled !== false)

  const toggle = (centerName) => {
    const updated = [...prefs]
    const idx = updated.indexOf(centerName)
    if (idx !== -1) updated.splice(idx, 1)
    else if (updated.length < 3) updated.push(centerName)
    onChange({ testCenterPrefs: updated })
  }

  return (
    <div className="space-y-5">
      <div className="card">
        <h3 className="font-bold text-[#1a1714] mb-2">Test Center Preferences</h3>
        <p className="text-[#5c5349] text-sm mb-1">
          Select up to <strong>3 test centers</strong> in order of preference for your {collegeName} entrance exam.
        </p>
        <p className="text-[#9e9089] text-xs mb-5">
          Your center is assigned instantly on submission — first come, first served. If your top choice is full you'll get your next available preference.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {available.map(({ name, capacity }) => {
            const rank     = prefs.indexOf(name)
            const selected = rank !== -1
            const filled   = enrollment[name] || 0
            const slots    = Math.max(0, capacity - filled)
            const isFull   = slots === 0
            const pct      = Math.min(100, Math.round((filled / capacity) * 100))
            return (
              <button key={name} onClick={() => !isFull && toggle(name)}
                className="relative p-4 rounded-xl text-left transition-all"
                style={{
                  background: isFull ? 'rgba(26,23,20,0.02)' : selected ? 'rgba(26,144,190,0.1)' : 'rgba(26,23,20,0.04)',
                  border: isFull ? '1.5px solid #e8e3dc' : selected ? '2px solid #1A90BE' : '1.5px solid #e8e3dc',
                  cursor: isFull ? 'not-allowed' : 'pointer',
                  opacity: isFull ? 0.55 : 1,
                }}>
                {selected && !isFull && (
                  <span className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center text-xs font-black text-white"
                    style={{ background: '#1A90BE' }}>{rank + 1}</span>
                )}
                {isFull && (
                  <span className="absolute top-2 right-2 text-xs font-bold px-1.5 py-0.5 rounded"
                    style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>Full</span>
                )}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={selected && !isFull ? '#1A90BE' : '#9e9089'} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="mb-2">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/>
                </svg>
                <p className="text-[#1a1714] font-semibold text-sm">{name}</p>

                {/* Slot fill bar */}
                <div className="mt-2 mb-1 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(26,23,20,0.08)' }}>
                  <div className="h-full rounded-full transition-all" style={{
                    width: `${pct}%`,
                    background: pct >= 90 ? '#ef4444' : pct >= 70 ? '#f59e0b' : '#34d399',
                  }} />
                </div>
                <p className="text-xs" style={{ color: isFull ? '#ef4444' : '#9e9089' }}>
                  {isFull ? 'No seats left' : `${slots} seat${slots !== 1 ? 's' : ''} available`}
                </p>
                {selected && !isFull && <p className="text-xs mt-0.5 font-semibold" style={{ color: '#1A90BE' }}>Priority {rank + 1}</p>}
              </button>
            )
          })}
        </div>

        {prefs.length > 0 && (
          <div className="mt-4 rounded-xl p-3" style={{ background: 'rgba(26,144,190,0.08)', border: '1px solid rgba(26,144,190,0.2)' }}>
            <p className="text-xs font-semibold mb-1.5" style={{ color: '#1A90BE' }}>Your preference order:</p>
            <div className="flex gap-2 flex-wrap">
              {prefs.map((c, i) => (
                <span key={c} className="text-xs px-2 py-0.5 rounded-full font-semibold"
                  style={{ background: 'rgba(26,144,190,0.15)', color: '#1A90BE' }}>
                  {i + 1}. {c}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card" style={{ background: 'rgba(5,150,105,0.06)', border: '1px solid rgba(5,150,105,0.2)' }}>
        <p className="text-xs font-semibold mb-1" style={{ color: '#059669' }}>Instant Assignment</p>
        <p className="text-xs text-[#5c5349]">
          Your test center is assigned the moment you submit — first come, first served. If your 1st choice is full, we'll assign your 2nd, then 3rd.
        </p>
      </div>

      {prefs.length === 0 && (
        <p className="text-xs text-center" style={{ color: '#9e9089' }}>Select at least 1 test center to continue</p>
      )}
      <div className="flex gap-3">
        <button onClick={onBack} className="btn-secondary flex-1 py-4">Back</button>
        <button onClick={onNext} disabled={prefs.length === 0} className="btn-primary flex-1 py-4"
          style={{ opacity: prefs.length === 0 ? 0.45 : 1 }}>
          Review Application
        </button>
      </div>
    </div>
  )
}

function Step3({ user, course, college, data, onSubmit, onBack, loading }) {
  return (
    <div className="space-y-5">
      <div className="card">
        <h3 className="font-bold text-[#1a1714] mb-4">Review Your Application</h3>
        {course && (
          <div className="rounded-xl p-4 mb-4" style={{ background: 'rgba(26,23,20,0.04)', border: '1px solid #e8e3dc' }}>
            <p className="text-[#1a1714] font-bold text-lg">{course.name}</p>
            <p className="text-[#5c5349]/70 text-sm">{college?.name} · {college?.location}</p>
          </div>
        )}
        <p className="text-xs font-semibold text-[#5c5349] uppercase tracking-wider mb-3">Personal Details</p>
        {[
          { label: 'Full Name', value: user?.name },
          { label: 'Index Number', value: user?.indexNumber },
          { label: 'Parent / Guardian', value: data.parentName },
          { label: 'Parent Phone', value: data.parentPhone ? `+975 ${data.parentPhone}` : '—' },
          { label: 'Dzongkhag', value: data.dzongkhag },
          { label: 'Gewog', value: data.gewog },
          { label: 'Chiwog', value: data.chiwog },
          { label: 'Willing to Self-Finance', value: data.selfFinance === 'yes' ? 'Yes' : data.selfFinance === 'no' ? 'No' : '—' },
        ].map(item => (
          <div key={item.label} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid rgba(26,23,20,0.04)' }}>
            <span className="text-[#5c5349] text-sm">{item.label}</span>
            <span className="text-[#1a1714] text-sm font-medium text-right max-w-[55%] truncate">{item.value || '—'}</span>
          </div>
        ))}
        {data.testCenterPrefs?.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-semibold text-[#5c5349] uppercase tracking-wider mb-2">Test Center Preferences</p>
            <div className="flex gap-2 flex-wrap">
              {data.testCenterPrefs.map((c, i) => (
                <span key={c} className="text-xs px-2 py-0.5 rounded-full font-semibold"
                  style={{ background: 'rgba(26,144,190,0.1)', color: '#1A90BE', border: '1px solid rgba(26,144,190,0.25)' }}>
                  {i + 1}. {c}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <p className="text-[#5c5349] text-xs leading-relaxed">
          By submitting, you confirm all information is accurate and complete. False information may result in disqualification.
        </p>
      </div>

      <div className="flex gap-3">
        <button onClick={onBack} className="btn-secondary flex-1 py-4">Back</button>
        <button onClick={onSubmit} disabled={loading} className="btn-primary flex-1 py-4">
          {loading ? 'Submitting...' : 'Submit Application'}
        </button>
      </div>
    </div>
  )
}

export default function Apply() {
  const { courses, scholarships, colleges } = useStore()
  const { id, step: stepParam } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { submitApplication, hasApplied, applications } = useApplications(user?.indexNumber)
  const [formData, setFormData] = useState({})
  const [loading, setLoading] = useState(false)

  const currentStep = stepParam ? parseInt(stepParam.replace('step', '')) || 1 : 1

  const course = courses.find(c => c.id === id)
  const scholarship = !course ? scholarships.find(s => s.id === id) : null
  const item = course || scholarship
  const college = course ? colleges.find(c => c.id === course.collegeId) : null
  const collegeId = course?.collegeId || null
  const STEPS = getSteps(collegeId)
  const withTestCenter = collegeId === 'gcit' || collegeId === 'cst' || collegeId === 'gcbs'
  const withMerit      = collegeId === 'sherubtse'
  const reviewStep     = withTestCenter ? 4 : 3

  if (!item) return (
    <div className="page-container text-center py-20">
      <p className="text-[#5c5349]">Application not found</p>
      <button onClick={() => navigate('/courses')} className="btn-primary mt-4">Back to Courses</button>
    </div>
  )

  if (scholarship && scholarship.status === 'closed') {
    return (
      <div className="page-container text-center py-20">
        <div className="mb-4 flex justify-center"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div>
        <h2 className="text-lg font-bold mb-2" style={{ color: '#1a1714' }}>Applications Closed</h2>
        <p className="text-sm mb-6" style={{ color: '#5c5349' }}>
          {scholarship.name} is currently closed.
          {scholarship.nextCycle ? ` Next cycle opens ${scholarship.nextCycle}.` : ''}
        </p>
        <button onClick={() => navigate('/scholarships')} className="btn-primary">Back to Scholarships</button>
      </div>
    )
  }

  // Block course applications when college admission deadline has passed
  if (course && college?.admissionDeadline) {
    const deadlineDate = new Date(college.admissionDeadline)
    const today = new Date(); today.setHours(0, 0, 0, 0)
    if (deadlineDate < today) {
      return (
        <div className="page-container text-center py-20">
          <div className="mb-4 flex justify-center"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#bab3a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div>
          <h2 className="text-lg font-bold mb-2" style={{ color: '#1a1714' }}>Admissions Closed</h2>
          <p className="text-sm mb-6" style={{ color: '#5c5349' }}>
            The admission deadline for {college.name} was {college.admissionDeadline}. Applications are no longer accepted for this intake.
          </p>
          <button onClick={() => navigate(`/courses/${course.id}`)} className="btn-primary">View Course Details</button>
        </div>
      )
    }
  }

  if (hasApplied(id)) {
    const existingApp = applications.find(a => {
      const cid = a.courseId && typeof a.courseId === 'object' ? a.courseId.courseId : a.courseId
      return cid === id || a.scholarshipId === id
    })
    navigate(existingApp ? `/applications/${existingApp.id}` : '/applications')
    return null
  }

  const goToStep = s => navigate(`/apply/${id}/step${s}`)

  const handleSubmit = async () => {
    setLoading(true)
    await new Promise(r => setTimeout(r, 1000))
    // Look up aggregate from BCSEA data
    let aggregate = null
    try {
      const db = JSON.parse(localStorage.getItem('ascend_accounts') || '[]')
      // Fallback: use index number to look up mock data aggregate
      const allAppsRaw = getAppsRaw()
      void allAppsRaw // just ensure import resolves
    } catch {}
    // Pull aggregate from mockBCSEADatabase via stored user index
    const storedUser = JSON.parse(localStorage.getItem('ascend_user') || '{}')
    try {
      const { mockBCSEADatabase } = await import('../data/mockData')
      aggregate = mockBCSEADatabase[storedUser.indexNumber]?.aggregate || null
    } catch {}

    const app = submitApplication(course?.id, {
      scholarshipId: scholarship?.id,
      courseName: course?.name,
      scholarshipName: scholarship?.name,
      college: college?.name || scholarship?.provider,
      provider: scholarship?.provider,
      type: course ? 'course' : 'scholarship',
      aggregate,
      ...(withMerit        ? { meritStatus: 'pending' }                              : {}),
      ...(withTestCenter   ? autoAssignTestCenter(collegeId, formData.testCenterPrefs || []) : {}),
      ...formData,
    })
    setLoading(false)
    navigate(`/apply/${app.id}/success`)
  }

  return (
    <div className="page-container max-w-lg mx-auto">
      <button onClick={() => navigate(course ? `/courses/${id}` : '/scholarships')} className="flex items-center gap-2 text-[#5c5349] hover:text-[#5c5349] text-sm mb-6 transition-colors">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      <div className="mb-6">
        <p className="text-[#5c5349] text-xs mb-1">Applying for</p>
        <h1 className="text-xl font-black text-[#1a1714]">{item.name}</h1>
      </div>

      <div className="flex items-center justify-between mb-8">
        {STEPS.map((s, idx) => {
          const state = currentStep === s.num ? 'active' : currentStep > s.num ? 'done' : 'pending'
          return (
            <div key={s.num} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all"
                  style={{
                    background: state === 'done' ? 'rgba(5,150,105,0.3)' : state === 'active' ? '#d6cfc6' : 'rgba(26,23,20,0.04)',
                    border: state === 'done' ? '2px solid #34d399' : state === 'active' ? '2px solid #1A56DB' : '2px solid #e8e3dc',
                    color: state === 'done' ? '#34d399' : state === 'active' ? '#1a1714' : '#bab3a8',
                  }}
                >
                  {state === 'done' ? (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      {s.icon === 'person'   && <><circle cx="12" cy="8" r="4"/><path d="M6 20v-2a6 6 0 0 1 12 0v2"/></>}
                      {s.icon === 'document' && <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z"/>}
                      {s.icon === 'pin'      && <><path d="M12 2C8.686 2 6 4.686 6 8c0 4.5 6 12 6 12s6-7.5 6-12c0-3.314-2.686-6-6-6z"/><circle cx="12" cy="8" r="2"/></>}
                      {s.icon === 'check'    && <path d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/>}
                    </svg>
                  )}
                </div>
                <span className="text-xs mt-1" style={{ color: state === 'active' ? '#1a1714' : '#bab3a8' }}>{s.label}</span>
              </div>
              {idx < STEPS.length - 1 && (
                <div className="flex-1 h-px mx-2 mb-5" style={{ background: currentStep > s.num ? '#34d399' : '#e8e3dc' }} />
              )}
            </div>
          )
        })}
      </div>

      {currentStep === 1 && (
        <Step1
          user={user}
          data={formData}
          onChange={updates => setFormData(prev => ({ ...prev, ...updates }))}
          onNext={() => goToStep(2)}
        />
      )}
      {currentStep === 2 && (
        <Step2
          data={formData}
          onChange={updates => setFormData(prev => ({ ...prev, ...updates }))}
          onNext={() => goToStep(withTestCenter ? 3 : reviewStep)}
          onBack={() => goToStep(1)}
          withTestCenter={withTestCenter}
          isScholarship={!!scholarship}
        />
      )}
      {currentStep === 3 && withTestCenter && (
        <StepTestCenter
          data={formData}
          onChange={updates => setFormData(prev => ({ ...prev, ...updates }))}
          onNext={() => goToStep(reviewStep)}
          onBack={() => goToStep(2)}
          collegeName={college?.name}
          collegeId={collegeId}
        />
      )}
      {currentStep === reviewStep && (
        <Step3
          user={user}
          course={course}
          college={college}
          data={formData}
          onSubmit={handleSubmit}
          onBack={() => goToStep(withTestCenter ? 3 : 2)}
          loading={loading}
        />
      )}
    </div>
  )
}
