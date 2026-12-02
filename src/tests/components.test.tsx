import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { AccountProvider } from '../contexts/AccountContext'
import { ToastProvider } from '../contexts/ToastContext'

const renderAt = (path: string) => render(<MemoryRouter initialEntries={[path]}><ToastProvider><AccountProvider><App/></AccountProvider></ToastProvider></MemoryRouter>)

beforeEach(() => { localStorage.clear(); sessionStorage.clear() })

describe('customer account', () => {
  it('signs in with the emailed code and shows the dashboard with the eight menu options', async () => {
    const user = userEvent.setup()
    renderAt('/login')
    await user.click(screen.getByRole('button', { name: /^Kiran Bhatt/ }))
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
})
