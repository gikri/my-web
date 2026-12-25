'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const router = useRouter()
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, password }),
      })
      if (res.ok) {
        router.push('/admin/dashboard')
      } else {
        const data = await res.json()
        setError(data.error ?? '로그인 실패')
      }
    } catch {
      setError('로그인할 수 없습니다. 연결을 확인하고 다시 시도하세요.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen min-h-dvh flex items-center justify-center bg-gray-950 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-gray-900 rounded-xl p-8 flex flex-col gap-5"
      >
        <h1 className="text-xl font-semibold text-white">Admin</h1>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="admin-id" className="text-sm text-gray-400">아이디</label>
          <input
            id="admin-id"
            type="text"
            autoCapitalize="none"
            spellCheck={false}
            value={id}
            onChange={(e) => setId(e.target.value)}
            required
            autoComplete="username"
            className="bg-gray-800 text-white rounded-lg px-3 py-2 text-base md:text-sm outline-none focus:ring-1 focus:ring-gray-500"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="admin-password" className="text-sm text-gray-400">비밀번호</label>
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            className="bg-gray-800 text-white rounded-lg px-3 py-2 text-base md:text-sm outline-none focus:ring-1 focus:ring-gray-500"
          />
        </div>

        {error && <p role="alert" className="text-red-400 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="bg-white text-gray-950 font-medium rounded-lg py-2 text-sm disabled:opacity-50 hover:bg-gray-100 transition-colors"
        >
          {loading ? '로그인 중...' : '로그인'}
        </button>
      </form>
    </main>
  )
}
