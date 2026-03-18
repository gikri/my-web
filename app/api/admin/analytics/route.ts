import { NextResponse } from 'next/server'
import { getSession } from '@/lib/admin-auth'
import { getOverview, getDeviceBreakdown, getTopSources } from '@/lib/analytics'

export async function GET() {
  const isAuthed = await getSession()
  if (!isAuthed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [overview, devices, sources] = await Promise.all([
    getOverview(),
    getDeviceBreakdown(),
    getTopSources(),
  ])

  return NextResponse.json({ overview, devices, sources })
}
