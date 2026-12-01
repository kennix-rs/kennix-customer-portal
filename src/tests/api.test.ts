import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiAccountService } from '../services/apiAccountService'

type Call = { url: string; method: string; body: Record<string, unknown> | null; auth: string | null }
let calls: Call[] = []
let replies: Record<string, { status: number; body?: unknown }> = {}

beforeEach(() => {
  calls = []
  localStorage.clear()
  replies = {
    'POST /portal/auth/code/': { status: 201, body: { expiresIn: 600, resendAfter: 30, previewCode: '123456' } },
    'POST /portal/auth/verify/': { status: 200, body: { token: 'tok-1', expiresIn: 43200, customer: {} } },
    'GET /portal/account/': { status: 200, body: { customer: { name: 'Kiran Bhatt' }, projects: [], categories: [], ratings: [] } },
  }
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit = {}) => {
    const path = url.split('/api/v1')[1]
    const method = init.method ?? 'GET'
    const headers = (init.headers ?? {}) as Record<string, string>
    calls.push({ url: path, method, body: init.body ? JSON.parse(String(init.body)) as Record<string, unknown> : null, auth: headers.Authorization ?? null })
    const answer = replies[`${method} ${path}`] ?? { status: 200, body: {} }
    return new Response(JSON.stringify(answer.body ?? {}), { status: answer.status, headers: { 'Content-Type': 'application/json' } })
  }))
})
afterEach(() => vi.unstubAllGlobals())

describe('customer account on the backend', () => {
  it('signs in with the code and sends the client token', async () => {
    const service = new ApiAccountService()
    expect((await service.requestCode('kiran.bhatt@example.com')).previewCode).toBe('123456')
    await service.verifyCode('kiran.bhatt@example.com', '123456')
    expect((await service.getAccount()).customer.name).toBe('Kiran Bhatt')
    expect(calls.at(-1)).toMatchObject({ url: '/portal/account/', auth: 'Client tok-1' })
    await service.raiseRequest('KX-2025-000386', { category: 'Payment Query', subject: 'Next', description: 'Next milestone amount?', attachments: [] })
    await service.approval('KX-2025-000398', 'pm-change-DCR-001', 'approve', '')
    expect(calls.slice(-2).map(c => `${c.method} ${c.url}`)).toEqual(['POST /portal/account/projects/KX-2025-000386/requests/', 'POST /portal/account/projects/KX-2025-000398/approvals/pm-change-DCR-001/'])
  })

  it('reports a refused action with the backend’s words', async () => {
    replies['POST /portal/account/requests/KEN-TKT-1/reply/'] = { status: 400, body: { message: 'This request is closed; raise a new one if you need help' } }
    await expect(new ApiAccountService().reply('KEN-TKT-1', 'hi')).rejects.toThrow(/closed/)
  })
})
