import { redirect } from 'next/navigation'
import { getSession } from '@/lib/admin-auth'
import { getOverview, getDeviceBreakdown, getTopSources } from '@/lib/analytics'
import LogoutButton from './logout-button'

export default async function DashboardPage() {
  const isAuthed = await getSession()
  if (!isAuthed) redirect('/admin')

  const [overview, devices, sources] = await Promise.all([
    getOverview(),
    getDeviceBreakdown(),
    getTopSources(),
  ])

  const totalSessions = devices.reduce((sum, d) => sum + Number(d.sessions), 0)

  return (
    <main className="min-h-screen bg-gray-950 text-white p-6 md:p-10">
      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Analytics</h1>
          <LogoutButton />
        </div>

        <p className="text-sm text-gray-500">최근 30일 기준</p>

        {/* 요약 카드 */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="활성 사용자" value={overview.activeUsers} />
          <StatCard label="페이지뷰" value={overview.pageViews} />
          {devices.map((d) => (
            <StatCard
              key={d.category}
              label={deviceLabel(d.category)}
              value={`${d.sessions}`}
              sub={totalSessions > 0 ? `${Math.round((Number(d.sessions) / totalSessions) * 100)}%` : undefined}
            />
          ))}
        </section>

        {/* 유입 경로 테이블 */}
        <section>
          <h2 className="text-lg font-medium mb-3">유입 경로</h2>
          <div className="bg-gray-900 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-gray-800">
                  <th className="text-left px-4 py-3">소스</th>
                  <th className="text-right px-4 py-3">세션</th>
                </tr>
              </thead>
              <tbody>
                {sources.map((s, i) => (
                  <tr key={i} className="border-b border-gray-800 last:border-0 hover:bg-gray-800/50">
                    <td className="px-4 py-3 text-gray-300 [overflow-wrap:anywhere]">{s.source || '(direct)'}</td>
                    <td className="px-4 py-3 text-right text-white">{Number(s.sessions).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-gray-900 rounded-xl px-4 py-5">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-2xl font-semibold [overflow-wrap:anywhere]">{Number(value).toLocaleString()}</p>
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
  )
}

function deviceLabel(category: string): string {
  const map: Record<string, string> = {
    desktop: 'PC',
    mobile: '모바일',
    tablet: '태블릿',
  }
  return map[category] ?? category
}
