import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { scholarships, getDaysUntil } from '../data/mockData'
import { getColleges, getCourses } from '../data/store'

/* ── Robot SVG ── */
function RobotSVG({ size = 64 }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="rHeadG" cx="38%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#ffffff"/>
          <stop offset="100%" stopColor="#c0c5ce"/>
        </radialGradient>
        <radialGradient id="rBodyG" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#ffffff"/>
          <stop offset="100%" stopColor="#c8cdd6"/>
        </radialGradient>
        <filter id="rEyeGlow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3.5" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="rShadow" x="-20%" y="-10%" width="140%" height="140%">
          <feDropShadow dx="0" dy="5" stdDeviation="9" floodColor="#000" floodOpacity="0.35"/>
        </filter>
      </defs>
      <g filter="url(#rShadow)">
        <ellipse cx="100" cy="178" rx="33" ry="30" fill="url(#rBodyG)"/>
        <rect x="42" y="72" width="116" height="88" rx="22" fill="url(#rHeadG)"/>
        <ellipse cx="31" cy="132" rx="11" ry="21" fill="url(#rBodyG)" transform="rotate(-28 31 132)"/>
        <ellipse cx="169" cy="148" rx="11" ry="20" fill="url(#rBodyG)" transform="rotate(12 169 148)"/>
      </g>
      <rect x="54" y="83" width="92" height="64" rx="14" fill="#0a0d12"/>
      <rect x="57" y="85" width="86" height="18" rx="10" fill="white" opacity="0.07"/>
      <g>
        <path d="M 73 116 Q 80 104 87 116" stroke="#4fc3f7" strokeWidth="5" strokeLinecap="round" fill="none" filter="url(#rEyeGlow)"/>
        <path d="M 73 116 Q 80 104 87 116" stroke="#87d8f7" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      </g>
      <g>
        <path d="M 113 116 Q 120 104 127 116" stroke="#4fc3f7" strokeWidth="5" strokeLinecap="round" fill="none" filter="url(#rEyeGlow)"/>
        <path d="M 113 116 Q 120 104 127 116" stroke="#87d8f7" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      </g>
    </svg>
  )
}

/* ── Build alert notifications from real data ── */
function buildAlerts() {
  const alerts = []
  scholarships.forEach(s => {
    if (s.status === 'open') {
      const d = getDaysUntil(s.deadline)
      if (d > 0 && d <= 60) {
        alerts.push({ title: `${s.name} — ${d} days left`, msg: `Deadline: ${s.deadline}. Don't miss out!` })
      }
    }
    if (s.status === 'opening-soon') {
      alerts.push({ title: `${s.name} Opening Soon`, msg: `Get your documents ready before the deadline!` })
    }
  })
  alerts.push({ title: 'Check Your Eligibility', msg: 'Visit Courses to see which RUB programmes you qualify for.' })
  alerts.push({ title: 'LamToen', msg: 'Click on me to chat! Ask about courses, scholarships, or deadlines.' })
  return alerts
}

/* ── Chatbot brain ── */
function generateReply(input, user) {
  const q = input.toLowerCase().trim()
  const colleges = getColleges()
  const courses = getCourses()

  if (/^(hi|hello|hey|namaste|good morning|good afternoon|kuzuzangpo)/.test(q)) {
    return user
      ? `Hello ${user.name?.split(' ')[0]}! 👋 I'm LamToen. Ask me about courses, colleges, scholarships, or deadlines!`
      : `Hello! 👋 I'm LamToen. I can help you with colleges, courses, and scholarships in Bhutan. What would you like to know?`
  }

  if (/thank|thanks|thank you/.test(q)) {
    return `You're welcome! 😊 Feel free to ask anything else about ASCEND, courses, or scholarships.`
  }

  if (/what can you|what do you|how can you|help me|capabilities/.test(q)) {
    return `I can help you with:\n\n• 🏛️ College information (Sherubtse, GCBS, GCIT, CST)\n• 📚 Course details and eligibility\n• 🎓 Scholarship info and deadlines\n• 📅 Upcoming application deadlines\n• ✅ Your eligibility (if logged in)\n\nJust ask away!`
  }

  // College lookup
  const collegeMatch = colleges.find(c =>
    q.includes(c.id) ||
    q.includes(c.name.toLowerCase()) ||
    (c.shortName && q.includes(c.shortName.toLowerCase()))
  )

  if (collegeMatch && !q.includes('course') && !q.includes('programme') && !q.includes('program')) {
    const cc = courses.filter(c => c.collegeId === collegeMatch.id)
    return `🏛️ **${collegeMatch.name}**\n📍 ${collegeMatch.location}\n🗓️ Est. ${collegeMatch.established}\n\n${collegeMatch.description}\n\n📚 Programmes (${cc.length}):\n${cc.map(c => `• ${c.name}`).join('\n')}\n\n🌐 ${collegeMatch.website}`
  }

  if (/list.*college|all college|which college|colleges in bhutan|rub college/.test(q)) {
    return `🏛️ **RUB Colleges on ASCEND:**\n\n${colleges.map(c => `• **${c.shortName || c.name}** — ${c.location}`).join('\n')}\n\nAsk about any college for more details!`
  }

  if (collegeMatch && (q.includes('course') || q.includes('programme') || q.includes('program'))) {
    const cc = courses.filter(c => c.collegeId === collegeMatch.id)
    return `📚 **Courses at ${collegeMatch.shortName || collegeMatch.name}:**\n\n${cc.map(c => `• **${c.name}** (${c.duration}) — ${c.fee}`).join('\n')}\n\nAsk about any course for full details!`
  }

  // Course lookup
  const courseMatch = courses.find(c =>
    q.includes(c.name.toLowerCase()) ||
    (q.includes('computer science') && c.id.includes('cs')) ||
    (q.includes('civil') && c.id.includes('civil')) ||
    (q.includes('electrical') && c.id.includes('electrical')) ||
    (q.includes('architecture') && c.id.includes('architecture')) ||
    (q.includes('bba') && c.id.includes('bba')) ||
    ((q.includes('b.com') || q.includes('bcom')) && c.id.includes('bcom')) ||
    (q.includes('electronics') && c.id.includes('ece')) ||
    ((q.includes('information technology') || (q.includes('it') && q.includes('be '))) && c.id.includes('be-it')) ||
    ((q.includes('interactive design') || q.includes('idd')) && c.id.includes('idd')) ||
    ((q.includes('environmental') || q.includes('env science')) && c.id.includes('env')) ||
    ((q.includes('bsc math') || (q.includes('mathematics') && !q.includes('engineering'))) && c.id.includes('bsc-math')) ||
    ((q.includes('physics') && !q.includes('engineering')) && c.id.includes('bsc-physics')) ||
    (q.includes('economics') && c.id.includes('economics'))
  )

  if (courseMatch) {
    const college = colleges.find(c => c.id === courseMatch.collegeId)
    const req = courseMatch.eligibility
    return `📘 **${courseMatch.name}**\n🏛️ ${college?.shortName || college?.name}\n\n• Duration: ${courseMatch.duration}\n• Seats: ${courseMatch.seats}\n• Fee: ${courseMatch.fee}\n• Category: ${courseMatch.category}\n\n✅ Eligibility:\n• Min. Aggregate: ${req.minAggregate}%\n• Stream: ${req.streams.join(', ')}\n${req.subjectRequirements?.length ? `• Subjects: ${req.subjectRequirements.map(r => `${r.subject} ≥ ${r.minMark}`).join(', ')}` : ''}\n\n${courseMatch.description}\n\n⭐ ${courseMatch.highlights.join(' • ')}`
  }

  if (/list.*course|all course|show.*course|what course/.test(q)) {
    const byCollege = colleges.map(col => {
      const cc = courses.filter(c => c.collegeId === col.id)
      return `**${col.shortName || col.name}:** ${cc.map(c => c.name).join(', ')}`
    })
    return `📚 **All Courses on ASCEND:**\n\n${byCollege.join('\n\n')}\n\nAsk about any specific course for details!`
  }

  if (/am i eligible|check.*eligib|my eligib|eligib.*me|can i apply/.test(q)) {
    if (!user) return `Please sign in first to check your eligibility! Once logged in, ask me again. 🎯`
    return `Hi ${user.name?.split(' ')[0]}! Head to the **Courses** page — each course shows a green ✅ or red ✗ based on your BHSEC results. 📊`
  }

  // Specific scholarship
  const schMatch = scholarships.find(s =>
    q.includes(s.id) ||
    q.includes(s.name.toLowerCase()) ||
    (q.includes('rgob') && s.id === 'rgob') ||
    (q.includes('iccr') && s.id === 'iccr') ||
    (q.includes('australia') && s.id === 'australia') ||
    (q.includes('druk gyalpo') && s.id === 'druk-gyalpo') ||
    ((q.includes('mext') || q.includes('japan')) && s.id === 'mext')
  )

  if (schMatch) {
    const days = getDaysUntil(schMatch.deadline)
    const statusLabel = schMatch.status === 'open' ? '🟢 Open' : schMatch.status === 'opening-soon' ? '🟡 Opening Soon' : '🔴 Closed'
    return `🎓 **${schMatch.name}**\n🏢 ${schMatch.provider}\n${statusLabel}\n\n💰 ${schMatch.amount}\n📅 Deadline: ${schMatch.deadline}${days > 0 ? ` (${days} days left)` : ''}\n\n✅ Eligibility: ${schMatch.eligibility}\n\n📋 Benefits:\n${schMatch.benefits.map(b => `• ${b}`).join('\n')}\n\n📁 Documents needed:\n${schMatch.documents.map(d => `• ${d}`).join('\n')}`
  }

  if (/scholarship|grant|funding|financial aid|stipend/.test(q)) {
    const open = scholarships.filter(s => s.status === 'open')
    const soon = scholarships.filter(s => s.status === 'opening-soon')
    const closed = scholarships.filter(s => s.status === 'closed')
    let reply = `🎓 **Scholarships on ASCEND:**\n\n`
    if (open.length) reply += `🟢 **Open Now:**\n${open.map(s => `• **${s.name}** — ${s.amount}\n  Deadline: ${s.deadline}`).join('\n')}\n\n`
    if (soon.length) reply += `🟡 **Opening Soon:**\n${soon.map(s => `• **${s.name}** — ${s.amount}`).join('\n')}\n\n`
    if (closed.length) reply += `🔴 **Closed:**\n${closed.map(s => `• ${s.name} (Next: ${s.nextCycle || 'TBA'})`).join('\n')}`
    reply += `\n\nAsk about any scholarship for full details!`
    return reply
  }

  if (/deadline|when.*close|closing|last date|due date/.test(q)) {
    const list = scholarships
      .filter(s => s.status !== 'closed')
      .map(s => ({ name: s.name, date: s.deadline, days: getDaysUntil(s.deadline) }))
      .sort((a, b) => a.days - b.days)
    return `📅 **Upcoming Deadlines:**\n\n${list.map(d => `• **${d.name}** — ${d.date} ${d.days > 0 ? `(${d.days} days left)` : '(Closing!)'}`).join('\n')}\n\nDon't miss your deadlines!`
  }

  if (/fee|cost|tuition|how much|price/.test(q)) {
    return `💰 **Course Fees:**\n\n${courses.map(c => `• ${c.name}: ${c.fee}`).join('\n')}\n\nAll fees are per academic year. Scholarships may cover these!`
  }

  if (/how long|duration|years|year.*course/.test(q)) {
    const grouped = {}
    courses.forEach(c => { if (!grouped[c.duration]) grouped[c.duration] = []; grouped[c.duration].push(c.name) })
    return `⏳ **Course Durations:**\n\n${Object.entries(grouped).map(([d, names]) => `**${d}:** ${names.join(', ')}`).join('\n\n')}`
  }

  if (/seat|intake|how many student|capacity/.test(q)) {
    return `🪑 **Seat Availability:**\n\n${courses.map(c => {
      const col = colleges.find(cl => cl.id === c.collegeId)
      return `• ${c.name} (${col?.shortName}): ${c.seats} seats`
    }).join('\n')}`
  }

  if (/how.*apply|apply.*how|application process|steps.*apply/.test(q)) {
    return `📝 **How to Apply:**\n\n1️⃣ Sign up with your BHSEC index number\n2️⃣ Your marks are fetched from BCSEA automatically\n3️⃣ Go to **Courses** and check eligibility\n4️⃣ Click **Apply** on an eligible course\n5️⃣ Fill in the form and submit\n6️⃣ View status under **Applications**\n\nAlso apply for scholarships from the **Scholarships** page!`
  }

  if (/what is ascend|about ascend|ascend platform/.test(q)) {
    return `🚀 **About ASCEND**\n\nBhutan's College Discovery Platform — where futures take flight!\n\nASCEND helps Class XII graduates:\n• Discover RUB college courses\n• Check eligibility from BHSEC results\n• Apply online\n• Find scholarships\n• Stay on top of deadlines\n\nPowered by BCSEA, MoESD, and RUB. 🇧🇹`
  }

  if (/engineering|be degree|bachelor.*engineer/.test(q)) {
    const eng = courses.filter(c => c.category === 'Engineering')
    return `⚙️ **Engineering at CST:**\n\n${eng.map(c => `• **${c.name}** (${c.duration}) — ${c.fee}\n  Min. aggregate: ${c.eligibility.minAggregate}%`).join('\n\n')}`
  }

  if (/technology|computer|it programme|tech course/.test(q)) {
    const tech = courses.filter(c => c.category === 'Technology')
    return `💻 **Technology Programmes:**\n\n${tech.map(c => {
      const col = colleges.find(cl => cl.id === c.collegeId)
      return `• **${c.name}** at ${col?.shortName} (${c.duration}) — ${c.fee}\n  Min. aggregate: ${c.eligibility.minAggregate}%`
    }).join('\n\n')}`
  }

  if (/business|commerce|bba|management/.test(q)) {
    const biz = courses.filter(c => c.category === 'Business')
    return `💼 **Business at GCBS:**\n\n${biz.map(c => `• **${c.name}** (${c.duration}) — ${c.fee}\n  Min. aggregate: ${c.eligibility.minAggregate}%`).join('\n\n')}`
  }

  if (/contact|website|email|phone|address/.test(q)) {
    return `📞 **College Websites:**\n\n${colleges.map(c => `• ${c.shortName || c.name}: ${c.website}`).join('\n')}`
  }

  return `I'm not sure about that. 🤔 Try asking:\n\n• "Tell me about GCIT"\n• "What is BSc Computer Science?"\n• "What scholarships are available?"\n• "Upcoming deadlines"\n• "Am I eligible?"\n• "How do I apply?"`
}

/* ── Message bubble ── */
function Bubble({ msg }) {
  const isBot = msg.role === 'bot'
  const lines = msg.text.split('\n')
  return (
    <div className={`flex ${isBot ? 'justify-start' : 'justify-end'} mb-3`}>
      {isBot && (
        <div style={{ width: 26, height: 26, borderRadius: '50%', background: '#1a1714', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 8, marginTop: 2, flexShrink: 0 }}>
          <RobotSVG size={18} />
        </div>
      )}
      <div style={{
        maxWidth: '82%',
        background: isBot ? '#ffffff' : '#1a1714',
        color: isBot ? '#1a1714' : '#f7f4ef',
        borderRadius: isBot ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
        padding: '9px 12px',
        fontSize: '12.5px',
        lineHeight: '1.55',
        border: isBot ? '1px solid #e8e3dc' : 'none',
        boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}>
        {lines.map((line, i) => {
          const parts = line.split(/(\*\*[^*]+\*\*)/)
          return (
            <div key={i}>
              {parts.map((p, j) =>
                p.startsWith('**') && p.endsWith('**')
                  ? <strong key={j}>{p.slice(2, -2)}</strong>
                  : p
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ── Quick suggestion chips ── */
const CHIPS = [
  'What colleges are available?',
  'Show all scholarships',
  'Upcoming deadlines',
  'How do I apply?',
  'Engineering courses',
  'Business courses',
]

export default function RobotMascot() {
  const [alertVisible, setAlertVisible] = useState(false)
  const [alertIdx, setAlertIdx]         = useState(0)
  const [chatOpen, setChatOpen]         = useState(false)
  const [messages, setMessages]         = useState([
    { role: 'bot', text: "Hi! 👋 I'm LamToen. Ask me about courses, colleges, scholarships, or deadlines. How can I help?" }
  ])
  const [input, setInput]   = useState('')
  const [typing, setTyping] = useState(false)
  const messagesEndRef      = useRef(null)
  const inputRef            = useRef(null)
  const { pathname }        = useLocation()

  const alerts = buildAlerts()

  // Hide on auth pages
  if (pathname === '/' || pathname === '/login' || pathname.startsWith('/signup') || pathname === '/forgot-password') return null

  // Show alert bubble after 2.8s
  useEffect(() => {
    const t = setTimeout(() => setAlertVisible(true), 2800)
    return () => clearTimeout(t)
  }, [])

  // Cycle alert messages every 8s
  useEffect(() => {
    if (!alertVisible) return
    const t = setInterval(() => setAlertIdx(i => (i + 1) % alerts.length), 8000)
    return () => clearInterval(t)
  }, [alertVisible])

  // Scroll chat to bottom
  useEffect(() => {
    if (chatOpen) setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 80)
  }, [messages, chatOpen])

  // Focus input when chat opens
  useEffect(() => {
    if (chatOpen) inputRef.current?.focus()
  }, [chatOpen])

  const user = (() => {
    try { return JSON.parse(localStorage.getItem('ascend_user') || 'null') } catch { return null }
  })()

  const sendMessage = (text) => {
    const q = (text || input).trim()
    if (!q) return
    setInput('')
    setMessages(m => [...m, { role: 'user', text: q }])
    setTyping(true)
    setTimeout(() => {
      setMessages(m => [...m, { role: 'bot', text: generateReply(q, user) }])
      setTyping(false)
    }, 600 + Math.random() * 400)
  }

  const handleKey = e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  const alert = alerts[alertIdx]

  return (
    <div id="robot-mascot" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>

      {/* Chatbot panel */}
      {chatOpen && (
        <div style={{
          width: 330,
          height: 490,
          background: '#f7f4ef',
          border: '1px solid #e8e3dc',
          borderRadius: 20,
          boxShadow: '0 12px 48px rgba(26,23,20,0.18)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'slideUp 0.2s ease',
        }}>
          {/* Header */}
          <div style={{ background: '#1a1714', padding: '11px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <RobotSVG size={26} />
              </div>
              <div>
                <div style={{ color: '#f7f4ef', fontSize: 13, fontWeight: 700 }}>LamToen</div>
                <div style={{ color: '#6ee7b7', fontSize: 10.5 }}>● Online</div>
              </div>
            </div>
            <button onClick={() => setChatOpen(false)} style={{ color: '#9e9089', background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}>×</button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 10px 4px', display: 'flex', flexDirection: 'column' }}>
            {messages.map((m, i) => <Bubble key={i} msg={m} />)}
            {typing && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <div style={{ width: 26, height: 26, borderRadius: '50%', background: '#1a1714', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <RobotSVG size={18} />
                </div>
                <div style={{ background: '#fff', border: '1px solid #e8e3dc', borderRadius: '4px 16px 16px 16px', padding: '9px 13px', display: 'flex', gap: 4 }}>
                  {[0,1,2].map(i => (
                    <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#bab3a8', animation: `dotBounce 1.2s ${i * 0.2}s infinite` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick chips */}
          <div style={{ padding: '5px 8px', overflowX: 'auto', display: 'flex', gap: 5, flexShrink: 0, borderTop: '1px solid #f0ede8' }}>
            {CHIPS.map((chip, i) => (
              <button key={i} onClick={() => sendMessage(chip)} style={{
                flexShrink: 0, padding: '4px 9px', borderRadius: 20,
                border: '1px solid #e8e3dc', background: '#fff', color: '#5c5349',
                fontSize: 10.5, cursor: 'pointer', whiteSpace: 'nowrap',
              }}>{chip}</button>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding: '7px 10px 11px', display: 'flex', gap: 7, flexShrink: 0 }}>
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask me anything..."
              style={{
                flex: 1, padding: '8px 13px', borderRadius: 20,
                border: '1px solid #e8e3dc', background: '#fff',
                fontSize: 12.5, color: '#1a1714', outline: 'none',
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || typing}
              style={{
                width: 34, height: 34, borderRadius: '50%',
                background: input.trim() && !typing ? '#1a1714' : '#e8e3dc',
                border: 'none', cursor: input.trim() && !typing ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, transition: 'background 0.15s',
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke={input.trim() && !typing ? '#f7f4ef' : '#bab3a8'} strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Alert bubble — only when chat is closed */}
      {alertVisible && !chatOpen && (
        <div
          onClick={() => setAlertIdx(i => (i + 1) % alerts.length)}
          style={{
            width: 250,
            background: '#ffffff',
            border: '1px solid #e8e3dc',
            borderRadius: 16,
            padding: '12px 14px',
            boxShadow: '0 4px 24px rgba(26,23,20,0.14)',
            position: 'relative',
            animation: 'slideUp 0.25s ease',
            cursor: 'pointer',
          }}>
          <button
            onClick={e => { e.stopPropagation(); setAlertVisible(false) }}
            style={{
              position: 'absolute', top: 7, right: 9,
              width: 18, height: 18, borderRadius: '50%',
              background: 'rgba(26,23,20,0.06)', border: 'none',
              cursor: 'pointer', fontSize: 12, color: '#9e9089',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >×</button>
          <p style={{ fontWeight: 700, fontSize: 11.5, color: '#1a1714', marginBottom: 3, paddingRight: 14 }}>{alert.title}</p>
          <p style={{ fontSize: 11, color: '#5c5349', lineHeight: 1.5 }}>{alert.msg}</p>
          {/* Dots */}
          <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
            {alerts.map((_, i) => (
              <div
                key={i}
                onClick={() => setAlertIdx(i)}
                style={{
                  height: 4, borderRadius: 2,
                  width: i === alertIdx ? 14 : 5,
                  background: i === alertIdx ? '#1a1714' : '#e8e3dc',
                  transition: 'all 0.3s', cursor: 'pointer',
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Robot button */}
      <button
        onClick={() => { setChatOpen(o => !o); setAlertVisible(false) }}
        style={{
          width: 64, height: 64,
          borderRadius: 18,
          background: chatOpen ? '#1a1714' : 'rgba(247,244,239,0.97)',
          border: `2px solid ${chatOpen ? '#1a1714' : '#e8e3dc'}`,
          boxShadow: '0 4px 20px rgba(26,23,20,0.18)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s',
          position: 'relative',
        }}
      >
        <RobotSVG size={48} />
        {/* Online dot */}
        <span style={{
          position: 'absolute', top: -3, right: -3,
          width: 12, height: 12, background: '#22c55e',
          borderRadius: '50%', border: '2px solid #fff',
        }} />
        {/* Alert count badge — only when chat is closed */}
        {!chatOpen && (
          <span style={{
            position: 'absolute', top: -6, left: -6,
            width: 18, height: 18, background: '#ef4444',
            borderRadius: '50%', border: '2px solid #fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 9, fontWeight: 700, color: '#fff',
          }}>
            {alerts.filter(a => a.title.includes('days left')).length || alerts.length}
          </span>
        )}
      </button>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes dotBounce {
          0%, 60%, 100% { transform: translateY(0); }
          30%            { transform: translateY(-5px); }
        }
      `}</style>
    </div>
  )
}
