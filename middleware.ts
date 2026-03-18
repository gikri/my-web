import { NextRequest, NextResponse } from 'next/server'
import { verifySessionToken } from '@/lib/admin-auth'

export async function middleware(req: NextRequest) {
  const session = req.cookies.get('admin_session')
  const isAuthed = session ? await verifySessionToken(session.value) : false

  if (!isAuthed) {
    return NextResponse.redirect(new URL('/admin', req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/dashboard/:path*'],
}
