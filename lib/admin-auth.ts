import { cookies } from 'next/headers'

const COOKIE_NAME = 'admin_session'
const SECRET = process.env.ADMIN_PASSWORD ?? 'fallback-secret'

async function sign(token: string): Promise<string> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(token))
  return Array.from(new Uint8Array(signature))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function createSessionToken(): Promise<string> {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  const token = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('')
  const sig = await sign(token)
  return `${token}.${sig}`
}

export async function verifySessionToken(value: string): Promise<boolean> {
  const [token, sig] = value.split('.')
  if (!token || !sig) return false
  const expected = await sign(token)
  return expected === sig
}

export async function getSession(): Promise<boolean> {
  const cookieStore = await cookies()
  const session = cookieStore.get(COOKIE_NAME)
  if (!session) return false
  return verifySessionToken(session.value)
}

export function getSessionCookieOptions() {
  return {
    name: COOKIE_NAME,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 60 * 60 * 8,
  }
}
