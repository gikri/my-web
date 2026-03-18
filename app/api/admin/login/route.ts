import { NextRequest, NextResponse } from 'next/server'
import { createSessionToken, getSessionCookieOptions } from '@/lib/admin-auth'

export async function POST(req: NextRequest) {
  const { id, password } = await req.json()

  if (
    id !== process.env.ADMIN_ID ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return NextResponse.json({ error: '아이디 또는 비밀번호가 올바르지 않습니다.' }, { status: 401 })
  }

  const token = await createSessionToken()
  const options = getSessionCookieOptions()
  const res = NextResponse.json({ ok: true })
  res.cookies.set({ ...options, value: token })

  return res
}
