// Run with node --env-file=.env --test tests/admin-analytics.mjs against next start.
import assert from 'node:assert/strict'
import test from 'node:test'

test('administrator can load analytics in the production build', async () => {
  const origin = new URL(process.env.TEST_URL || 'http://127.0.0.1:3000')
  assert.equal(origin.hostname, '127.0.0.1')
  const { ADMIN_ID: id, ADMIN_PASSWORD: password } = process.env
  assert.ok(id && password)
  const response = await fetch(new URL('/api/admin/login', origin), {
    method: 'POST',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, password }),
  })
  assert.equal(response.status, 200)
  const cookie = response.headers.get('set-cookie')?.split(';')[0]
  assert.ok(cookie)
  const options = { headers: { cookie }, redirect: 'error' }
  const api = await fetch(new URL('/api/admin/analytics', origin), options)
  assert.equal(api.status, 200)
  const data = await api.json()
  assert.ok(data.overview && Array.isArray(data.devices) && Array.isArray(data.sources))
  const dashboard = await fetch(new URL('/admin/dashboard', origin), options)
  assert.equal(dashboard.status, 200)
  assert.ok((await dashboard.text()).includes('>Analytics<'))
})
