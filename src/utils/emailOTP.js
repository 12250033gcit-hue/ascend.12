// ─────────────────────────────────────────────────────────────────────────────
//  Email OTP — powered by EmailJS (free tier: 200 emails/month)
//
//  SETUP STEPS (one-time, ~5 minutes):
//  1. Go to https://www.emailjs.com and create a free account
//  2. Add an Email Service (Gmail recommended) → copy the SERVICE ID
//  3. Create an Email Template with these variables:
//       Subject : Your ASCEND OTP Code
//       Body    : Hi {{student_name}}, your OTP is: {{otp}}  (expires in 10 minutes)
//       To      : {{to_email}}
//     Copy the TEMPLATE ID
//  4. Go to Account → API Keys → copy your PUBLIC KEY
//  5. Paste all three below (or put them in your .env file as VITE_ variables)
// ─────────────────────────────────────────────────────────────────────────────

const SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID  || 'YOUR_SERVICE_ID'
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'YOUR_TEMPLATE_ID'
const PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY  || 'YOUR_PUBLIC_KEY'

/** Generate a cryptographically random 6-digit OTP */
export function generateOTP() {
  const array = new Uint32Array(1)
  crypto.getRandomValues(array)
  return String(array[0] % 900000 + 100000) // always 6 digits: 100000–999999
}

/**
 * Send OTP to the given email address via EmailJS.
 * Returns { success: true } or throws an Error.
 */
export async function sendOTPEmail({ toEmail, otp, studentName }) {
  // Lazy-load EmailJS so it doesn't block the initial bundle
  const emailjs = (await import('@emailjs/browser')).default

  const templateParams = {
    to_email:     toEmail,
    otp:          otp,
    student_name: studentName || 'Student',
  }

  const response = await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY)

  if (response.status !== 200) {
    throw new Error(`EmailJS error: ${response.text}`)
  }

  return { success: true }
}
