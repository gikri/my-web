import { NextResponse } from 'next/server'
import { getSessionCookieOptions } from '@/lib/admin-auth'

export async function POST() {
  const options = getSessionCookieOptions()
  const res = NextResponse.json({ ok: true })
  res.cookies.set({ ...options, value: '', maxAge: 0 })
  return res
}
