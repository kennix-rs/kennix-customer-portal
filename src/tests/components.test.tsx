import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { FileLinks } from '../components/files'
import { AccountProvider } from '../contexts/AccountContext'
import { ToastProvider } from '../contexts/ToastContext'

const renderAt = (path: string) => render(<MemoryRouter initialEntries={[path]}><ToastProvider><AccountProvider><App/></AccountProvider></ToastProvider></MemoryRouter>)

beforeEach(() => { localStorage.clear(); sessionStorage.clear() })

describe('customer account', () => {
  it('signs in with the emailed code and shows the dashboard with the eight menu options', async () => {
    const user = userEvent.setup()
    renderAt('/login')
    expect(screen.queryByText(/Demo customers|Kiran Bhatt/)).not.toBeInTheDocument()
    await user.type(screen.getByLabelText(/Email address/), 'kiran.bhatt@example.com')
    await user.click(screen.getByRole('button', { name: /Email me a code/ }))
    const code = (await screen.findByText(/^\d{6}$/)).textContent!
    await user.type(screen.getByLabelText(/6-digit code/), code)
    await user.click(screen.getByRole('button', { name: /Sign in/ }))
    expect(await screen.findByText(/Welcome to KENNIX, Kiran/, {}, { timeout: 8000 })).toBeInTheDocument()
    expect(screen.getByText('Project ID: KX-PR-2025-000386')).toBeInTheDocument()
    for (const label of ['Project progress', 'Current stage', 'Total project value', 'Total amount paid', 'Quality status', 'Expected handover', 'Latest Project Update', 'Pending Approvals']) expect(screen.getByText(label)).toBeInTheDocument()
    for (const item of ['My Project', 'Design & Approvals', 'Project Progress', 'Quality Assurance', 'Payments', 'Documents', 'Customer Support']) expect(screen.getAllByText(item).length).toBeGreaterThan(0)
  })

  it('raises a support request and shows its ticket number', async () => {
    const user = userEvent.setup()
    renderAt('/login')
    await user.type(screen.getByLabelText(/Email address/), 'aman.chopra@example.com')
    await user.click(screen.getByRole('button', { name: /Email me a code/ }))
    const code = (await screen.findByText(/^\d{6}$/)).textContent!
    await user.type(screen.getByLabelText(/6-digit code/), code)
    await user.click(screen.getByRole('button', { name: /Sign in/ }))
    await screen.findByText(/Welcome to KENNIX/, {}, { timeout: 8000 })
    await user.click(screen.getAllByText('Customer Support')[0])
    await user.selectOptions(screen.getByLabelText(/Select category/), 'Construction Progress')
    await user.type(screen.getByLabelText(/Subject/), 'Plinth timeline')
    await user.type(screen.getByLabelText(/^Description/), 'When will the plinth work start?')
    await user.click(screen.getByRole('button', { name: 'Submit request' }))
    expect(await screen.findByText(/Plinth timeline — Received/, {}, { timeout: 8000 })).toBeInTheDocument()
    expect(screen.getByText('KEN-TKT-1056')).toBeInTheDocument()
  })

  describe('files (CRM corrections, item 10)', () => {
    afterEach(() => vi.restoreAllMocks())

    it('opens an uploaded file in a new tab through its link; a file kept by name only shows the name', async () => {
      const { accountService } = await import('../services/accountService')
      const tab = { opener: {}, location: { href: '' }, close: vi.fn() }
      vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window)
      vi.spyOn(accountService, 'fileLink').mockResolvedValue('https://files.example/plan.pdf?signature=1')
      const user = userEvent.setup()
      render(<ToastProvider><FileLinks files={[{ id: '0b7c2f1e-3a4d-4e5f-8a9b-0c1d2e3f4a5b', name: 'Design-A-rev3.pdf' }, { id: '', name: 'Payment-schedule.pdf' }]}/></ToastProvider>)
      expect(screen.queryByRole('button', { name: /Payment-schedule\.pdf/ })).not.toBeInTheDocument()
      expect(screen.getByText('Payment-schedule.pdf')).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: /Design-A-rev3\.pdf/ }))
      await vi.waitFor(() => expect(tab.location.href).toBe('https://files.example/plan.pdf?signature=1'))
      expect(accountService.fileLink).toHaveBeenCalledWith('0b7c2f1e-3a4d-4e5f-8a9b-0c1d2e3f4a5b')
      expect(tab.opener).toBeNull()
    })

    it('closes the new tab and explains when the file can’t be opened', async () => {
      const { accountService } = await import('../services/accountService')
      const tab = { opener: {}, location: { href: '' }, close: vi.fn() }
      vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window)
      vi.spyOn(accountService, 'fileLink').mockRejectedValue(new Error('File not found'))
      const user = userEvent.setup()
      render(<ToastProvider><FileLinks files={[{ id: '0b7c2f1e-3a4d-4e5f-8a9b-0c1d2e3f4a5b', name: 'Design-A-rev3.pdf' }]}/></ToastProvider>)
      await user.click(screen.getByRole('button', { name: /Design-A-rev3\.pdf/ }))
      expect(await screen.findByText('Could not open the file')).toBeInTheDocument()
      expect(screen.getByText('File not found')).toBeInTheDocument()
      expect(tab.close).toHaveBeenCalled()
    })
  })
})
