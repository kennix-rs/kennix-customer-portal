import { Headphones, Mail, Phone, Star, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Status } from '../components/account'
import { Button, Card, Field } from '../components/ui'
import { useAccount } from '../contexts/AccountContext'
import { formatDate } from '../lib/utils'
import { accountService } from '../services/accountService'
import type { Contact, SupportRequest } from '../types'

/** Document §10 (and the CSM document §16–17): raise a request, get a ticket number, track it to resolution, confirm and rate. */
export function SupportPage() {
  const { account, project, run } = useAccount()
  const [form, setForm] = useState({ category: '', subject: '', description: '', attachments: [] as string[] })
  if (!account || !project) return null
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    let number = ''
    const ok = await run(async () => { number = (await accountService.raiseRequest(project.journeyId, form)).number }, 'Request received')
    if (ok) setForm({ category: '', subject: '', description: '', attachments: [] })
    if (ok && number) document.getElementById(number)?.scrollIntoView({ behavior: 'smooth' })
  }
  const contacts = [project.contact, project.support.csm && { ...project.support.csm, role: 'Customer Support' }].filter(Boolean) as Contact[]
  return <>
    <h2 className="text-2xl font-bold text-[#173d2f]">Customer Support</h2>
    <p className="mt-1 text-sm text-slate-600">Queries, complaints, site visits and warranty support. You get a ticket number and can follow it until it is resolved.</p>
    <div className="mt-4 grid gap-3 md:grid-cols-2">{contacts.map(contact => <Card key={contact.role} className="flex items-start gap-3 p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700">{contact.role === 'Customer Support' ? <Headphones size={19}/> : <UserRound size={19}/>}</span>
      <div><p className="text-xs text-slate-500">{contact.role === 'Customer Support' ? 'Your support executive' : `Your ${contact.role}: your dedicated point of contact`}</p><p className="text-sm font-bold text-slate-900">{contact.name}</p>
        <p className="mt-1 flex flex-wrap gap-3 text-xs text-teal-700"><a href={`mailto:${contact.email}`} className="inline-flex items-center gap-1"><Mail size={12}/>{contact.email}</a>{contact.phone && <a href={`tel:${contact.phone}`} className="inline-flex items-center gap-1"><Phone size={12}/>{contact.phone}</a>}</p></div>
    </Card>)}</div>
    <Card className="mt-4 p-5"><h3 className="text-sm font-bold text-slate-900">Raise a request</h3>
      <form onSubmit={submit} className="mt-3 grid gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Select category" required><select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option value="">Choose…</option>{account.categories.map(c => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Subject" required><input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="A few words"/></Field>
        </div>
        <Field label="Description" required><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe your query or concern"/></Field>
        <Field label="Photos or documents" hint="Optional"><input type="file" multiple onChange={e => setForm({ ...form, attachments: Array.from(e.target.files ?? []).map(file => file.name) })}/></Field>
        <div><Button>Submit request</Button></div>
      </form>
    </Card>
    <h3 className="mb-3 mt-6 text-sm font-bold text-slate-900">My Support Requests</h3>
    {project.support.tickets.length === 0 ? <p className="text-sm text-slate-500">No requests yet.</p> : <div className="space-y-3">{project.support.tickets.map(ticket => <RequestCard key={ticket.number} ticket={ticket} ratings={account.ratings}/>)}</div>}
  </>
}

function RequestCard({ ticket, ratings }: { ticket: SupportRequest; ratings: string[] }) {
  const { run } = useAccount()
  const [reply, setReply] = useState('')
  const [rating, setRating] = useState(0)
  const [resolved, setResolved] = useState<'yes' | 'no' | ''>('')
  const [comment, setComment] = useState('')
  const latest = [...ticket.updates].reverse().find(u => u.from === 'KENNIX')
  return <Card id={ticket.number} className="p-5">
    <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-bold text-slate-500">{ticket.number}</p><p className="text-base font-bold text-slate-900">{ticket.subject} — {ticket.status}</p><p className="text-xs text-slate-500">Request raised: {formatDate(ticket.raisedAt)}{ticket.nextUpdate ? ` · Next expected update: ${formatDate(ticket.nextUpdate)}` : ''} · Team: {ticket.team}</p></div><Status value={ticket.status}/></div>
    {ticket.escalated && <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">Your request has been escalated to our senior team.</p>}
    <ol className="mt-4 grid gap-1.5 sm:grid-cols-5">{ticket.steps.map((step, i) => <li key={step} className={`rounded-lg border px-2 py-2 text-[11px] font-semibold ${i <= ticket.step ? 'border-teal-200 bg-teal-50 text-teal-800' : 'border-slate-200 text-slate-400'}`}>{i + 1}. {step}</li>)}</ol>
    {latest && <p className="mt-3 text-sm text-slate-700"><strong>Latest update:</strong> {latest.text}</p>}
    {ticket.resolution && <p className="mt-2 rounded-lg bg-green-50 p-3 text-sm text-green-800"><strong>Resolution:</strong> {ticket.resolution}</p>}
    <details className="mt-3"><summary className="cursor-pointer text-xs font-semibold text-teal-700">All updates ({ticket.updates.length})</summary>
      <div className="mt-2 space-y-2">{ticket.updates.map((u, i) => <div key={i} className={`rounded-lg p-2.5 text-xs ${u.from === 'You' ? 'bg-blue-50' : 'bg-slate-50'}`}><p className="text-slate-800">{u.text}</p><p className="mt-0.5 text-[10px] text-slate-500">{u.from} · {formatDate(u.at, true)}</p></div>)}</div>
    </details>
    {ticket.status !== 'Closed' && !ticket.canConfirm && <form className="mt-3 flex flex-col gap-2 sm:flex-row" onSubmit={async e => { e.preventDefault(); if (await run(() => accountService.reply(ticket.number, reply), 'Message sent')) setReply('') }}>
      <input className="input" value={reply} onChange={e => setReply(e.target.value)} placeholder="Reply or add information" aria-label={`Reply on ${ticket.number}`}/><Button size="sm" variant="secondary">Send</Button>
    </form>}
    {(ticket.canConfirm || ticket.canGiveFeedback) && <form className="mt-4 rounded-xl border border-teal-200 bg-teal-50/40 p-4" onSubmit={async e => { e.preventDefault(); if (!resolved) return; await run(() => accountService.feedback(ticket.number, { rating, resolved: resolved === 'yes', comment }, ratings), resolved === 'yes' ? 'Thank you for confirming' : 'We will review your request again') }}>
      <p className="text-sm font-bold text-slate-900">How was your support experience?</p>
      <div className="mt-2 flex gap-1" role="radiogroup" aria-label="Rating">{ratings.map((label, i) => <button key={label} type="button" role="radio" aria-checked={rating === i + 1} aria-label={label} title={label} onClick={() => setRating(i + 1)} className={i < rating ? 'text-amber-500' : 'text-slate-300'}><Star size={24} fill="currentColor"/></button>)}</div>
      {rating > 0 && <p className="text-xs text-slate-600">{ratings[rating - 1]}</p>}
      <p className="mt-3 text-sm text-slate-800">Has your concern been resolved satisfactorily?</p>
      <div className="mt-1 flex gap-2"><label className="choice"><input type="radio" name={`${ticket.number}-ok`} checked={resolved === 'yes'} onChange={() => setResolved('yes')}/>Yes</label><label className="choice"><input type="radio" name={`${ticket.number}-ok`} checked={resolved === 'no'} onChange={() => setResolved('no')}/>No</label></div>
      <div className="mt-3"><Field label="Additional feedback (optional)"><textarea value={comment} onChange={e => setComment(e.target.value)}/></Field></div>
      <Button size="sm" className="mt-3" disabled={!rating || !resolved}>Submit</Button>
    </form>}
    {ticket.feedback && <p className="mt-3 text-xs text-slate-600">Your feedback: {'★'.repeat(ticket.feedback.rating)} {ticket.feedback.label} · resolved: {ticket.feedback.resolved ? 'Yes' : 'No'}</p>}
  </Card>
}
