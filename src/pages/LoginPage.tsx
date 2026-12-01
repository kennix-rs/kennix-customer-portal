import { ArrowRight, KeyRound, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Button, Field } from '../components/ui'
import { useAccount } from '../contexts/AccountContext'
import { accountService, DATA_MODE, DEMO_EMAILS } from '../services/accountService'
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
  return <main className="min-h-screen bg-white">
    <header className="account-header"><div><h1>KENNIX</h1><p>Connecting People, Creating Places Together.</p></div></header>
    <section className="mx-auto max-w-md px-5 py-12">
      <div className="rounded-2xl border border-slate-200 p-6 shadow-[0_18px_60px_rgba(23,61,47,.08)] sm:p-8">
        <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-teal-50 text-teal-700">{challenge ? <KeyRound size={22}/> : <Mail size={22}/>}</div>
        <h2 className="text-2xl font-bold text-slate-950">My KENNIX account</h2>
        <p className="mt-2 text-sm text-slate-600">{challenge ? `If ${challenge.email} is registered with us, we have emailed it a 6-digit code. It expires in 10 minutes.` : 'Enter the email address you gave KENNIX. We will email you a sign-in code; there is no password.'}</p>
        {!challenge ? <form onSubmit={ask} className="mt-6 space-y-4">
          <Field label="Email address" required><input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></Field>
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <Button className="w-full" disabled={busy}>Email me a code <ArrowRight size={16}/></Button>
        </form> : <form onSubmit={verify} className="mt-6 space-y-4">
          {challenge.previewCode && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{DATA_MODE === 'api' ? 'Staging' : 'Preview'}: your code is <strong className="font-mono text-base">{challenge.previewCode}</strong></p>}
          <Field label="6-digit code" required><input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e => setCode(e.target.value)}/></Field>
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <Button className="w-full" disabled={busy}>Sign in <ArrowRight size={16}/></Button>
          <div className="flex justify-between text-xs"><button type="button" className="font-semibold text-teal-700" onClick={() => { setChallenge(null); setCode(''); setError('') }}>Use another email</button><button type="button" className="font-semibold text-teal-700" onClick={() => void ask()}>Send a new code</button></div>
        </form>}
      </div>
      {!challenge && <div className="mt-6"><p className="mb-2 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">Demo customers</p>
        <div className="flex flex-wrap justify-center gap-2">{DEMO_EMAILS.map(address => <button key={address} type="button" onClick={() => setEmail(address)} className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-700 hover:border-teal-300 hover:bg-teal-50">{address.split('@')[0].split('.').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')}</button>)}</div></div>}
    </section>
  </main>
}
