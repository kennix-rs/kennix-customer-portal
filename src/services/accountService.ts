/**
 * LocalAccountService: the customer account preview. Sign-in works like the real one (a 6-digit code
 * emailed to the address KENNIX has on file: expires after 10 minutes, a new one after 30 seconds, 5 wrong
 * tries), but the preview shows the code on screen and keeps everything in this browser. The demo is the
 * backend's own demo (`export_support_demo`), so the API mode shows the same customers.
 */
import demo from '../data/demo.json'
import { now, shortDate, shortRupees } from '../lib/utils'
import type { Account, Challenge, Notice, Project, Session, SupportRequest } from '../types'
import { ApiAccountService } from './apiAccountService'
import { AccountError } from './errors'

export { AccountError }
const STORAGE_KEY = 'kennix.customer-account.state.v1'
export const SESSION_KEY = 'kennix.customer-account.session.v1'
const CODE_KEY = 'kennix.customer-account.code.v1'
const MINUTE = 60_000

interface Stored { accounts: (Account & { email: string })[]; counter: number }
interface PendingCode { email: string; code: string; expiresAt: number; resendAt: number; tries: number }

const STEPS = ['Request received', 'Assigned to concerned team', 'Inspection and resolution in progress', 'Resolution completed', 'Customer confirmation']
// The customer's categories → the team that handles them (as the backend routes them).
const TEAM: Record<string, string> = {
  'General Query': 'Project Management', 'Design Modification': 'Architecture', 'Construction Progress': 'Project Management',
  'Quality Concern': 'Quality Assurance', 'Payment Query': 'Finance', 'Site Visit Request': 'Project Management',
  'Warranty & Service Request': 'Warranty Support', Complaint: 'Project Management',
}
// What the request is filed under, as the CSM sees it.
const FILED: Record<string, string> = {
  'General Query': 'Construction Progress', 'Design Modification': 'Architecture & Design', 'Construction Progress': 'Construction Progress',
  'Quality Concern': 'Construction Quality', 'Payment Query': 'Payments', 'Site Visit Request': 'Site Visit', 'Warranty & Service Request': 'Warranty', Complaint: 'Construction Progress',
}
// Next update by the request's priority (the CSM's resolution SLA, in working days).
const DAYS: Record<string, number> = { 'Quality Concern': 2, Complaint: 2, 'Design Modification': 3, 'Payment Query': 3, 'Warranty & Service Request': 3 }

export const DEMO_EMAILS = ['kiran.bhatt@example.com', 'gurleen.kaur@example.com', 'gaurav.khanna@example.com', 'neelam.arya@example.com', 'anil.saxena@example.com', 'sunita.rana@example.com']

function initial(): Stored {
  const accounts = structuredClone(demo.accounts) as unknown as (Account & { email: string })[]
  const numbers = accounts.flatMap(a => a.projects.flatMap(p => p.support.tickets.map(t => Number(t.number.split('-').at(-1)))))
  return { accounts, counter: Math.max(1055, ...numbers) }
}

export class LocalAccountService {
  private read(): Stored {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) return JSON.parse(saved) as Stored
    } catch { /* start again from the demo */ }
    const state = initial()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return state
  }

  private write(state: Stored) { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) }

  private session(): Session | null {
    try {
      const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') as Session | null
      return session && session.expiresAt > now().getTime() ? session : null
    } catch { return null }
  }

  private mine(state: Stored) {
    const session = this.session()
    const account = session && state.accounts.find(a => a.email === session.email)
    if (!account) throw new AccountError('Sign in with the code we email you.', undefined, 'not_signed_in')
    return account
  }

  private change<T>(work: (account: Account & { email: string }, state: Stored) => T): T {
    const state = this.read()
    const result = work(this.mine(state), state)
    this.write(state)
    return result
  }

  // --- Sign-in --------------------------------------------------------------------------------

  /** Same answer for every email: the portal never reveals who is a customer. */
  async requestCode(rawEmail: string): Promise<Challenge> {
    const email = rawEmail.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AccountError('Enter a valid email address')
    const at = now().getTime()
    const pending = this.pending()
    if (pending && pending.email === email && pending.resendAt > at) throw new AccountError(`Wait ${Math.ceil((pending.resendAt - at) / 1000)} seconds before asking for a new code`)
    const known = this.read().accounts.some(a => a.email === email)
    const code = String(Math.floor(100000 + Math.random() * 900000))
    const challenge = { email, code, expiresAt: at + 10 * MINUTE, resendAt: at + 30_000, tries: 0 }
    sessionStorage.setItem(CODE_KEY, JSON.stringify(challenge))
    return { email, expiresAt: challenge.expiresAt, resendAt: challenge.resendAt, previewCode: known ? code : undefined }
  }

  private pending(): PendingCode | null {
    try { return JSON.parse(sessionStorage.getItem(CODE_KEY) || 'null') as PendingCode | null } catch { return null }
  }

  async verifyCode(rawEmail: string, rawCode: string): Promise<Session> {
    const email = rawEmail.trim().toLowerCase()
    const code = rawCode.replace(/\D/g, '')
    const pending = this.pending()
    const at = now().getTime()
    if (!pending || pending.email !== email || pending.expiresAt < at) throw new AccountError('This code has expired. Ask for a new one.')
    if (pending.tries >= 5) throw new AccountError('Too many wrong tries. Ask for a new code.')
    const known = this.read().accounts.some(a => a.email === email)
    if (code !== pending.code || !known) {
      pending.tries += 1
      sessionStorage.setItem(CODE_KEY, JSON.stringify(pending))
      throw new AccountError(`That code isn’t right. ${Math.max(0, 5 - pending.tries)} tries left.`)
    }
    sessionStorage.removeItem(CODE_KEY)
    const session = { email, token: `preview-${email}`, expiresAt: at + 12 * 60 * MINUTE }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    return session
  }

  signOut() { localStorage.removeItem(SESSION_KEY) }
  isSignedIn() { return !!this.session() }
  reset() { localStorage.removeItem(STORAGE_KEY) }

  async getAccount(): Promise<Account> {
    const account = this.mine(this.read())
    return structuredClone({ ...account, projects: account.projects.map(project => ({ ...project, notifications: notices(project) })) })
  }

  // --- Support requests -----------------------------------------------------------------------

  /** The preview keeps file names only; the live site opens them (CRM corrections, item 10). */
  async fileLink(_fileId: string): Promise<string> {
    throw new AccountError('The preview keeps file names only; files open on the live site')
  }

  async raiseRequest(journeyId: string, input: { category: string; subject: string; description: string; attachments: string[] }): Promise<SupportRequest> {
    return this.change((account, state) => {
      const project = account.projects.find(p => p.journeyId === journeyId)
      if (!project) throw new AccountError('Project not found')
      if (!account.categories.includes(input.category)) throw new AccountError('Choose a category')
      const missing = [...(input.subject.trim().length < 3 ? ['Subject'] : []), ...(input.description.trim().length < 10 ? ['Describe your query or concern'] : [])]
      if (missing.length) throw new AccountError('Your request needs a few more details', missing)
      state.counter += 1
      const at = now()
      const request: SupportRequest = {
        number: `KEN-TKT-${state.counter}`, subject: input.subject.trim(), category: FILED[input.category] ?? input.category, description: input.description.trim(),
        status: 'Received', step: 0, steps: STEPS, team: TEAM[input.category] ?? 'Customer Support', raisedAt: at.toISOString(),
        nextUpdate: new Date(at.getTime() + (DAYS[input.category] ?? 5) * 86_400_000).toISOString(), escalated: false, resolution: '',
        updates: [{ text: 'We have received your request. Our team is reviewing it and will keep you updated.', at: at.toISOString(), from: 'KENNIX' }],
        feedback: null, canConfirm: false, canGiveFeedback: false, attachments: input.attachments.filter(Boolean),
      }
      project.support.tickets.unshift(request)
      return structuredClone(request)
    })
  }

  async reply(number: string, text: string) {
    this.change(account => {
      const request = account.projects.flatMap(p => p.support.tickets).find(t => t.number === number)
      if (!request) throw new AccountError('Request not found')
      if (request.status === 'Closed') throw new AccountError('This request is closed; raise a new one if you need help')
      if (text.trim().length < 3) throw new AccountError('Write your message')
      request.updates.push({ text: text.trim(), at: now().toISOString(), from: 'You' })
      if (request.status === 'Waiting for your reply') { request.status = 'In progress'; request.step = 2 }
    })
  }

  /** "No" reopens the request for review instead of closing it. */
  async feedback(number: string, input: { rating: number; resolved: boolean; comment: string }, ratings: string[]) {
    this.change(account => {
      const request = account.projects.flatMap(p => p.support.tickets).find(t => t.number === number)
      if (!request) throw new AccountError('Request not found')
      if (!request.canConfirm && !request.canGiveFeedback) throw new AccountError('You can confirm once we have shared the resolution')
      if (!(input.rating >= 1 && input.rating <= 5)) throw new AccountError('Choose a rating from 1 to 5')
      const at = now().toISOString()
      request.feedback = { rating: input.rating, label: ratings[input.rating - 1], resolved: input.resolved, comment: input.comment.trim(), at }
      request.updates.push({ text: `Feedback: ${ratings[input.rating - 1]}; resolved: ${input.resolved ? 'Yes' : 'No'}.${input.comment.trim() ? ` ${input.comment.trim()}` : ''}`, at, from: 'You' })
      request.canConfirm = false
      request.canGiveFeedback = false
      if (input.resolved) { request.status = 'Closed'; request.step = 4 } else {
        request.status = 'Reopened'
        request.step = 2
        request.updates.push({ text: 'We have reopened your request and will review it again.', at, from: 'KENNIX' })
      }
    })
  }

  /** Approve, Request Changes or Add Comments on something waiting for the customer. */
  async approval(journeyId: string, itemId: string, action: 'approve' | 'request_changes' | 'comment', comment: string) {
    this.change((account, state) => {
      const project = account.projects.find(p => p.journeyId === journeyId)
      const item = project?.designs.pendingApprovals.find(i => i.id === itemId)
      if (!project || !item) throw new AccountError('That approval isn’t waiting for you')
      if (action === 'approve') {
        project.designs.pendingApprovals = project.designs.pendingApprovals.filter(i => i.id !== itemId)
        for (const design of project.designs.items) if (design.status === 'Awaiting your approval') design.status = 'Approved by you; KENNIX sign-off in progress'
        return
      }
      if (comment.trim().length < (action === 'comment' ? 3 : 10)) throw new AccountError(action === 'comment' ? 'Write your comment' : 'Describe the changes you would like')
      if (action === 'request_changes') {
        state.counter += 1
        const at = now().toISOString()
        project.support.tickets.unshift({
          number: `KEN-TKT-${state.counter}`, subject: `Changes requested: ${item.title}`, category: itemId.startsWith('pm-') ? 'Additional Work' : 'Architecture & Design', description: comment.trim(),
          status: 'Received', step: 0, steps: STEPS, team: itemId.startsWith('pm-') ? 'PM / Estimation' : 'Architecture', raisedAt: at, nextUpdate: new Date(now().getTime() + 3 * 86_400_000).toISOString(),
          escalated: false, resolution: '', updates: [{ text: 'We have received your request. Our team is reviewing it and will keep you updated.', at, from: 'KENNIX' }],
          feedback: null, canConfirm: false, canGiveFeedback: false, attachments: [],
        })
        // A design comes back only once the architect re-submits it (CRM corrections 2, item 14).
        if (itemId.startsWith('arch-')) {
          project.designs.pendingApprovals = project.designs.pendingApprovals.filter(i => i.id !== itemId)
          for (const design of project.designs.items) if (design.status === 'Awaiting your approval') design.status = 'Changes requested: the architect is revising'
        }
      }
    })
  }
}

/** What the bell shows (the backend works out the same list). */
export function notices(project: Project): Notice[] {
  const items: Notice[] = project.designs.pendingApprovals.map(item => ({ kind: 'approval', text: `Awaiting your approval: ${item.title}`, at: item.since }))
  for (const ticket of project.support.tickets) {
    const last = [...ticket.updates].reverse().find(u => u.from === 'KENNIX')
    if (last && ticket.status !== 'Closed') items.push({ kind: 'support', text: `${ticket.number}: ${last.text}`, at: last.at })
  }
  // Payment reminders stay until Finance confirms the payment (from five days before it is due).
  for (const row of project.payments.schedule) {
    if (!row.reminder) continue
    items.push({ kind: 'payment', text: `Payment ${row.status === 'Overdue' ? 'was due on' : 'due by'} ${shortDate(row.dueOn)}: ${row.name}, ${shortRupees(row.balance)}`, at: '' })
  }
  if (project.latestUpdate) items.push({ kind: 'progress', text: project.latestUpdate.text, at: project.latestUpdate.date })
  return items
}

export const DATA_MODE: 'local' | 'api' = import.meta.env.VITE_DATA_MODE === 'api' ? 'api' : 'local'
export type AccountService = Pick<LocalAccountService, keyof LocalAccountService>
export const accountService: AccountService = DATA_MODE === 'api' ? new ApiAccountService() : new LocalAccountService()
