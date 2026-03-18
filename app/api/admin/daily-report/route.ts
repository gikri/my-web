import { NextRequest, NextResponse } from 'next/server'
import { getOverview, getDeviceBreakdown, getTopSources } from '@/lib/analytics'
import { sendTelegramMessage } from '@/lib/telegram'

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-report-secret')
  if (secret !== process.env.DAILY_REPORT_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [overview, devices, sources] = await Promise.all([
    getOverview(),
    getDeviceBreakdown(),
    getTopSources(),
  ])

  const deviceLines = devices
    .map((d) => `  ${deviceLabel(d.category)}: ${Number(d.sessions).toLocaleString()}`)
    .join('\n')

  const sourceLines = sources
    .slice(0, 5)
    .map((s, i) => `  ${i + 1}. ${s.source || '(direct)'}: ${Number(s.sessions).toLocaleString()}`)
    .join('\n')

  const today = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Seoul',
  })

  const message = [
    `<b>일일 방문 리포트</b>`,
    `${today}`,
    ``,
    `활성 사용자: <b>${Number(overview.activeUsers).toLocaleString()}</b>`,
    `페이지뷰: <b>${Number(overview.pageViews).toLocaleString()}</b>`,
    ``,
    `<b>기기별</b>`,
    deviceLines,
    ``,
    `<b>유입 경로 Top 5</b>`,
    sourceLines,
  ].join('\n')

  await sendTelegramMessage(message)

  return NextResponse.json({ ok: true })
}

function deviceLabel(category: string): string {
  const map: Record<string, string> = {
    desktop: 'PC',
    mobile: '모바일',
    tablet: '태블릿',
  }
  return map[category] ?? category
}
