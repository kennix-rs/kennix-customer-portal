/**
 * ApiAccountService: the customer account on the KENNIX backend.
 *   POST /portal/auth/code/   {email}        → same answer for every email (on staging also the code)
 *   POST /portal/auth/verify/ {email, code}  → a session token valid for 12 hours
 *   GET  /portal/account/                    → the projects and support requests (Authorization: Client <token>)
 * plus raising requests, replying, feedback and approvals under /portal/account/.
 */
import type { Account, Challenge, Session, SupportRequest } from '../types'
import { AccountError } from './errors'

const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:8000/api/v1'
const SESSION_KEY = 'kennix.customer-account.session.v1'

function stored(): Session | null {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') as Session | null
    return session && session.expiresAt > Date.now() ? session : null
  } catch { return null }
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const session = stored()
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method, headers: { 'Content-Type': 'application/json', ...(session ? { Authorization: `Client ${session.token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new AccountError('Could not reach KENNIX. Check your connection and try again.')
  }
  const data = await response.json().catch(() => ({})) as Record<string, unknown>
  if (!response.ok) {
    if (response.status === 401) localStorage.removeItem(SESSION_KEY)
    throw new AccountError(String(data.message ?? 'Something went wrong. Try again.'), data.missing as string[] | undefined, String(data.code ?? ''))
  }
  return data as T
}

export class ApiAccountService {
  async requestCode(email: string): Promise<Challenge> {
    const answer = await call<{ expiresIn: number; resendAfter: number; previewCode?: string; expires_in?: number; resend_after?: number; preview_code?: string }>('POST', '/portal/auth/code/', { email: email.trim() })
    const at = Date.now()
    return { email: email.trim().toLowerCase(), expiresAt: at + (answer.expiresIn ?? answer.expires_in ?? 600) * 1000, resendAt: at + (answer.resendAfter ?? answer.resend_after ?? 30) * 1000, previewCode: answer.previewCode ?? answer.preview_code }
  }

  async verifyCode(email: string, code: string): Promise<Session> {
    const answer = await call<{ token: string; expiresIn?: number; expires_in?: number }>('POST', '/portal/auth/verify/', { email: email.trim(), code: code.replace(/\D/g, '') })
    const session = { email: email.trim().toLowerCase(), token: answer.token, expiresAt: Date.now() + (answer.expiresIn ?? answer.expires_in ?? 43_200) * 1000 }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    return session
  }

  signOut() { localStorage.removeItem(SESSION_KEY) }
  isSignedIn() { return !!stored() }
  reset() {}

  async getAccount(): Promise<Account> { return call<Account>('GET', '/portal/account/') }

  /** A link that opens one of the customer's files (designs, documents, photos) for five minutes. */
  async fileLink(fileId: string): Promise<string> {
    return (await call<{ url: string }>('GET', `/portal/account/files/${encodeURIComponent(fileId)}/link/`)).url
  }

  async raiseRequest(journeyId: string, input: { category: string; subject: string; description: string; attachments: string[] }): Promise<SupportRequest> {
    return call<SupportRequest>('POST', `/portal/account/projects/${encodeURIComponent(journeyId)}/requests/`, input)
  }

  async reply(number: string, text: string) { await call('POST', `/portal/account/requests/${encodeURIComponent(number)}/reply/`, { text }) }

  async feedback(number: string, input: { rating: number; resolved: boolean; comment: string }, ratings: string[]) {
    void ratings
    await call('POST', `/portal/account/requests/${encodeURIComponent(number)}/feedback/`, input)
  }

  async approval(journeyId: string, itemId: string, action: 'approve' | 'request_changes' | 'comment', comment: string) {
    await call('POST', `/portal/account/projects/${encodeURIComponent(journeyId)}/approvals/${encodeURIComponent(itemId)}/`, { action, comment })
  }
}
