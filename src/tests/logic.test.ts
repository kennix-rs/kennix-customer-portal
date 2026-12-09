import { beforeEach, describe, expect, it } from 'vitest'
import { LocalAccountService, notices } from '../services/accountService'

const service = new LocalAccountService()
const signIn = async (email: string) => {
  const challenge = await service.requestCode(email)
  await service.verifyCode(email, challenge.previewCode!)
}

beforeEach(() => { localStorage.clear(); sessionStorage.clear() })

describe('sign-in by emailed code', () => {
  it('gives the same answer for any email, and signs in only a customer with the right code', async () => {
    const stranger = await service.requestCode('nobody@example.com')
    expect(stranger.previewCode).toBeUndefined()
    sessionStorage.clear()
    const challenge = await service.requestCode('Kiran.Bhatt@example.com')
    expect(challenge.previewCode).toMatch(/^\d{6}$/)
    await expect(service.requestCode('kiran.bhatt@example.com')).rejects.toThrow(/Wait \d+ seconds/)
    await expect(service.verifyCode('kiran.bhatt@example.com', '000000')).rejects.toThrow(/4 tries left/)
    await service.verifyCode('kiran.bhatt@example.com', challenge.previewCode!)
    expect(service.isSignedIn()).toBe(true)
    const account = await service.getAccount()
    expect(account.customer.name).toBe('Kiran Bhatt')
    expect(account.projects[0].projectId).toBe('KX-PR-2025-000386')
  })
})

describe('the account', () => {
  it('shows the project in simple words: stages, quality, payments, documents', async () => {
    await signIn('kiran.bhatt@example.com')
    const [project] = (await service.getAccount()).projects
    expect(project.stages).toHaveLength(10)
    expect(project.journey).toHaveLength(10)
    expect(project.documents).toHaveLength(10)
    expect(project.payments.outstanding).toBe(project.payments.totalValue - project.payments.paid)
    expect(JSON.stringify(project)).not.toMatch(/NCR-|priority|sla/i)
  })

  it('raises a request with a ticket number and tracks it', async () => {
    await signIn('kiran.bhatt@example.com')
    await expect(service.raiseRequest('KX-2025-000386', { category: 'Payment Query', subject: 'x', description: '', attachments: [] })).rejects.toMatchObject({ missing: ['Subject', 'Describe your query or concern'] })
    const request = await service.raiseRequest('KX-2025-000386', { category: 'Payment Query', subject: 'Next milestone', description: 'Please confirm the next milestone amount.', attachments: [] })
    expect(request).toMatchObject({ number: 'KEN-TKT-1056', status: 'Received', team: 'Finance', step: 0 })
    await service.reply(request.number, 'Also send the last receipt')
    const [project] = (await service.getAccount()).projects
    expect(project.support.tickets[0].updates.at(-1)).toMatchObject({ from: 'You' })
  })

  it('confirms a resolution with feedback, and reopens on "No"', async () => {
    await signIn('sanjay.kalra@example.com')
    const ratings = (await service.getAccount()).ratings
    await service.feedback('KEN-TKT-1055', { rating: 2, resolved: false, comment: 'SN-005 still open' }, ratings)
    const ticket = (await service.getAccount()).projects[0].support.tickets.find(t => t.number === 'KEN-TKT-1055')!
    expect(ticket).toMatchObject({ status: 'Reopened', feedback: { label: 'Dissatisfied', resolved: false } })
  })

  it('reminds the customer of a payment from five days before it is due until Finance confirms it', async () => {
    // Ritika Jain (409): the waterproofing milestone was raised when the stage was cleared; due 17 Nov.
    await signIn('ritika.jain@example.com')
    const [project] = (await service.getAccount()).projects
    const due = project.payments.schedule.find(row => row.key === 'waterproofing')!
    expect(due).toMatchObject({ status: 'Due', dueOn: '2026-11-17', reminder: true, balance: 10_80_000 })
    expect(project.payments.nextMilestone?.key).toBe('waterproofing')
    expect(notices(project)).toContainEqual({ kind: 'payment', text: 'Payment due by 17 Nov 2026: Waterproofing milestone (5%), ₹10.8 L', at: '' })
    // Upcoming milestones carry a planned date for the customer.
    expect(project.payments.schedule.find(row => row.key === 'plastering')).toMatchObject({ status: 'Upcoming', reminder: false })
    expect(project.payments.schedule.find(row => row.key === 'plastering')!.tentativeOn).toMatch(/^2026-|^2027-/)
  })

  it('approves a change request, or asks for changes as a new request', async () => {
    await signIn('gaurav.khanna@example.com')
    let [project] = (await service.getAccount()).projects
    expect(project.designs.pendingApprovals.map(p => p.id)).toEqual(['pm-change-DCR-001'])
    expect(notices(project)[0]).toMatchObject({ kind: 'approval' })
    await expect(service.approval(project.journeyId, 'pm-change-DCR-001', 'request_changes', 'short')).rejects.toThrow(/Describe the changes/)
    await service.approval(project.journeyId, 'pm-change-DCR-001', 'approve', '')
    ;[project] = (await service.getAccount()).projects
    expect(project.designs.pendingApprovals).toEqual([])
  })
})
