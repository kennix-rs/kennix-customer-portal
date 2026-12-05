import { useState } from 'react'
import { Status } from '../components/account'
import { FileLinks } from '../components/files'
import { Button, Card, Field } from '../components/ui'
import { useAccount } from '../contexts/AccountContext'
import { formatDate, rupees } from '../lib/utils'
import { accountService } from '../services/accountService'

/** Document §5: designs and the customer's confirmations: Approve, Request Changes or Add Comments. */
export function DesignsPage() {
  const { project, run } = useAccount()
  const [notes, setNotes] = useState<Record<string, string>>({})
  if (!project) return null
  const act = (id: string, action: 'approve' | 'request_changes' | 'comment', message: string) =>
    run(() => accountService.approval(project.journeyId, id, action, notes[id] ?? ''), message).then(ok => { if (ok) setNotes(current => ({ ...current, [id]: '' })) })
  return <>
    <h2 className="text-2xl font-bold text-[#173d2f]">Design &amp; Approvals</h2>
    {project.designs.pendingApprovals.length > 0 && <Card className="mt-4 border-amber-200"><div className="section-title"><div><h2>Waiting for your approval</h2><p>Approve, ask for changes, or add a comment</p></div></div>
      {project.designs.pendingApprovals.map(item => <div key={item.id} className="border-b border-slate-100 p-5 last:border-0">
        <p className="text-sm font-bold text-slate-900">{item.title}</p><p className="mt-1 text-sm text-slate-600">{item.description}</p>{item.files && item.files.length > 0 && <div className="mt-2 rounded-lg bg-slate-50 p-3"><p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Review before you approve</p><FileLinks files={item.files} className="mt-1.5"/></div>}
        <div className="mt-3"><Field label="Your comments or the changes you would like"><textarea value={notes[item.id] ?? ''} onChange={e => setNotes({ ...notes, [item.id]: e.target.value })}/></Field></div>
        <div className="mt-3 flex flex-wrap gap-2"><Button size="sm" onClick={() => void act(item.id, 'approve', 'Thank you: approval recorded')}>Approve</Button><Button size="sm" variant="secondary" onClick={() => void act(item.id, 'request_changes', 'Change request sent to our team')}>Request Changes</Button><Button size="sm" variant="ghost" onClick={() => void act(item.id, 'comment', 'Comment sent')}>Add Comments</Button></div>
      </div>)}
    </Card>}
    <Card className="mt-4"><div className="section-title"><div><h2>My designs</h2></div></div>
      {project.designs.items.map(item => <div key={item.name} className="metric-row"><div><strong className="text-sm text-slate-800">{item.name}</strong><FileLinks files={item.files} className="mt-1"/></div><Status value={item.status}/></div>)}
    </Card>
    {project.designs.options.length > 0 && <Card className="mt-4"><div className="section-title"><div><h2>Architectural design options</h2></div></div>{project.designs.options.map(o => <div key={o.name} className="metric-row"><div><strong className="text-sm text-slate-800">{o.name}</strong><span className="block text-xs text-slate-500">{o.area}</span></div>{o.chosen && <Status value="Approved"/>}</div>)}</Card>}
    <Card className="mt-4"><div className="section-title"><div><h2>Approved change requests</h2></div></div>
      {project.designs.approvedChanges.length === 0 ? <p className="p-5 text-sm text-slate-500">No approved changes.</p> : project.designs.approvedChanges.map(c => <div key={c.id} className="metric-row"><div><strong className="text-sm text-slate-800">{c.description}</strong><span className="block text-xs text-slate-500">Approved {formatDate(c.approvedOn)} · additional cost {rupees(c.cost)}</span></div></div>)}
    </Card>
  </>
}
