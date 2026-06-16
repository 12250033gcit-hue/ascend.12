// ─────────────────────────────────────────────
//  Firebase Configuration
//  Replace with your own Firebase project config
//  from https://console.firebase.google.com
// ─────────────────────────────────────────────
import { initializeApp } from 'firebase/app'
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth'

const firebaseConfig = {
  // Reads from .env file — see .env.example for setup instructions
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "YOUR_APP_ID",
}

// Initialize Firebase
let app
let auth

try {
  app = initializeApp(firebaseConfig)
  auth = getAuth(app)
} catch (error) {
  console.warn('Firebase initialization failed — running in demo mode:', error.message)
}

export { auth, RecaptchaVerifier, signInWithPhoneNumber }

// ─────────────────────────────────────────────
//  Setup invisible reCAPTCHA verifier
// ─────────────────────────────────────────────
export function setupRecaptcha(containerId) {
  if (!auth) return null
  try {
    const verifier = new RecaptchaVerifier(auth, containerId, {
      size: 'invisible',
      callback: () => {},
      'expired-callback': () => {},
    })
    return verifier
  } catch (e) {
    console.warn('RecaptchaVerifier setup failed:', e)
    return null
  }
}

// ─────────────────────────────────────────────
//  Send OTP
// ─────────────────────────────────────────────
export async function sendOTP(phoneNumber, appVerifier) {
  if (!auth || !appVerifier) {
    // Demo fallback — simulate OTP send
    return { demo: true }
  }
  try {
    const result = await signInWithPhoneNumber(auth, phoneNumber, appVerifier)
    return result
  } catch (error) {
    throw error
  }
}

// ─────────────────────────────────────────────
//  Verify OTP
// ─────────────────────────────────────────────
export async function verifyOTP(confirmationResult, otp) {
  if (confirmationResult?.demo) {
    // Demo mode: any 6-digit code works, or use test code 123456
    if (otp === '123456' || otp.length === 6) {
      return { user: { phoneNumber: '+97517123456' } }
    }
    throw new Error('Invalid OTP code')
  }
  try {
    const result = await confirmationResult.confirm(otp)
    return result
  } catch (error) {
    throw error
  }
}
