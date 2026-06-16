# ASCEND 🚀
**Bhutan's College Discovery & Application Platform for Class 12 BHSEC Students**

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
# Edit .env with your Firebase + Claude API keys

# 3. Run development server
npm run dev
# → Open http://localhost:3000
```

## Demo Credentials

**BHSEC Index Numbers (signup page):**
| Index Number | Student | Aggregate | Stream |
|---|---|---|---|
| `202400000042` | Karma Wangchuk | 70.2% | Science |
| `202400000087` | Tshering Dema | 85.2% | Science |
| `202400000134` | Sonam Choden | 71.8% | Arts |
| `202400000219` | Dorji Namgyal | 62.2% | Commerce |
| `202400000305` | Pema Zangpo | 49.4% | Science |

**OTP:** Use `123456` (or add `+97517123456` as test number in Firebase)

**Login:** Any email + any password (demo mode)

## API Keys Required

### Firebase (Phone OTP)
1. Go to https://console.firebase.google.com
2. Create a project → Enable **Phone Authentication**
3. Add test number: `+97517123456` → code `123456`
4. Copy config to `.env`

### Claude API (Robot Mascot Chat)
1. Go to https://console.anthropic.com
2. Create API key
3. Add to `.env` as `VITE_CLAUDE_API_KEY`

> The app runs in **demo mode** without these keys — OTP accepts `123456`, robot gives preset answers.

## Project Structure

```
src/
├── pages/          # All 18 route pages
├── components/     # TopNav, BottomNav, Layout, RobotMascot
├── data/           # mockData.js (BCSEA, courses, scholarships)
├── hooks/          # useAuth.js (localStorage persistence)
├── utils/          # eligibility.js (course matching logic)
└── firebase.js     # Firebase OTP integration
```

## Tech Stack
- **React 18** + **Vite** + **Tailwind CSS**
- **Three.js** (3D landing page particles + floating shapes)
- **GSAP ScrollTrigger** (scroll animations)
- **Firebase Phone Auth** (real SMS OTP)
- **React Router v6** (all routes)
- **localStorage** (mock backend persistence)

## Backend (Verbal Pitch)
Production backend: **Node.js + Express + PostgreSQL on Supabase**
- REST API replacing mock data objects
- BCSEA API integration for real results fetch
- JWT authentication
- Real-time application status via Supabase realtime

---
*Built for Bhutan's hackathon — ASCEND MVP 2026*
