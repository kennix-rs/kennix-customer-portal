import { ArrowRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { LoginLayout } from '../components/LoginLayout'
import { Button, Field } from '../components/ui'
import { useAccount } from '../contexts/AccountContext'
import { accountService, DATA_MODE } from '../services/accountService'
import type { Challenge } from '../types'

/** Sign in with a 6-digit code emailed to the address KENNIX has on file (no password). */
export function LoginPage() {
  const { signedIn, signedInNow } = useAccount()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (signedIn) return <Navigate to="/" replace/>
  const ask = async (event?: FormEvent) => {
    event?.preventDefault()
    setError('')
    setBusy(true)
    try { setChallenge(await accountService.requestCode(email)) } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong') } finally { setBusy(false) }
  }
  const verify = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try { await accountService.verifyCode(email, code); await signedInNow(); navigate('/') } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong') } finally { setBusy(false) }
  }
  const subtitle = challenge
    ? `If ${challenge.email} is registered with us, we have emailed it a 6-digit code. It expires in 10 minutes.`
    : 'Enter the email address you gave KENNIX. We will email you a sign-in code; there is no password.'
  return <LoginLayout portal="Customer Account" title={challenge ? 'Check your email' : 'My KENNIX account'} subtitle={subtitle} note="Follow your home, from design to handover">
    {!challenge ? <form onSubmit={ask} className="space-y-4">
      <Field label="Email address" required><input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></Field>
      {error && <p role="alert" className="login-error">{error}</p>}
      <Button className="login-submit" disabled={busy}>{busy ? 'Sending…' : <>Email me a code <ArrowRight size={16}/></>}</Button>
    </form> : <form onSubmit={verify} className="space-y-4">
      {challenge.previewCode && <p className="login-note">{DATA_MODE === 'api' ? 'Staging' : 'Preview'}: your code is <strong className="font-mono text-base">{challenge.previewCode}</strong></p>}
      <Field label="6-digit code" required><input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e => setCode(e.target.value)} className="tracking-[.3em]"/></Field>
      {error && <p role="alert" className="login-error">{error}</p>}
      <Button className="login-submit" disabled={busy}>{busy ? 'Signing in…' : <>Sign in <ArrowRight size={16}/></>}</Button>
      <div className="flex justify-between gap-3"><button type="button" className="login-link" onClick={() => { setChallenge(null); setCode(''); setError('') }}>Use another email</button><button type="button" className="login-link" onClick={() => void ask()}>Send a new code</button></div>
    </form>}
  </LoginLayout>
}
