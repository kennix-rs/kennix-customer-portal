import { ClipboardCheck, Phone, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Elevation } from '../components/account'
import { Progress } from '../components/ui'
import { useAccount } from '../contexts/AccountContext'
import { formatDate, monthYear, rupees } from '../lib/utils'

/** Document §3: the customer should understand the project's status within 30 seconds of logging in. */
export function DashboardPage() {
  const { account, project } = useAccount()
  if (!account || !project) return null
  const money = project.payments
  const next = money.nextMilestone
  const pending = project.designs.pendingApprovals.length
  const quality = project.quality.status
  return <>
    <h2 className="text-2xl font-bold text-[#173d2f]">Welcome to KENNIX, {account.customer.name.split(' ')[0]}</h2>
    <p className="mt-1 text-sm text-slate-500">Project ID: {project.projectId}</p>
    <div className="mt-4"><Elevation caption={project.designs.items.find(item => item.name === '3D Elevation')?.status === 'Approved' ? `Approved 3D elevation${project.designs.elevation ? ` (${project.designs.elevation})` : ''}: illustration of your design.` : 'Your approved 3D elevation will appear here once the design is approved.'}/></div>
    <h3 className="mt-6 text-lg font-bold text-slate-900">My Dream Home</h3>
    <dl className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <div className="tile"><dt>Project progress</dt><dd className="text-[#2f8a5f]">{project.progress}%</dd><div className="mt-2"><Progress value={project.progress}/></div></div>
      <div className="tile"><dt>Current stage</dt><dd className="text-base">{project.currentStage}</dd><p className="mt-1 text-xs text-slate-500">{project.stageStatus || (project.closed ? 'Closed' : 'In progress')}</p></div>
      <div className="tile"><dt>Total project value</dt><dd>{rupees(money.totalValue)}</dd></div>
      <div className="tile"><dt>Total amount paid</dt><dd>{rupees(money.paid)}</dd></div>
      <div className="tile"><dt>Quality status</dt><dd className={`text-base ${quality === 'Rectification in Progress' ? 'text-red-700' : 'text-[#2f8a5f]'}`}>{quality}</dd></div>
      <div className="tile"><dt>Expected handover</dt><dd className="text-base">{project.expectedCompletion ? monthYear(project.expectedCompletion) : 'After the construction schedule'}</dd></div>
      <div className="tile sm:col-span-2 xl:col-span-3"><dt>Next payment milestone</dt><dd className="text-base">{next ? `${next.name}: ${rupees(next.balance)} – ${next.status}` : 'All payments complete'}</dd>{next && (next.dueOn || next.tentativeOn) && <p className="mt-1 text-xs text-slate-500">{next.dueOn ? `${next.status === 'Overdue' ? 'Was due on' : 'Due by'} ${formatDate(next.dueOn)}` : `Tentatively ${formatDate(next.tentativeOn)}`}</p>}</div>
    </dl>
    <section className="tile mt-3"><h4 className="text-sm font-bold text-slate-900">Latest Project Update</h4><p className="mt-1 text-sm text-slate-700">{project.latestUpdate?.text ?? 'We will post your first update soon.'}</p>{project.latestUpdate && <p className="mt-1 text-xs text-slate-500">Last updated: {formatDate(project.latestUpdate.date)}</p>}</section>
    <div className="mt-3 grid gap-3 md:grid-cols-2">
      <Link to="/designs" className="tile flex items-start gap-3 hover:border-teal-300"><ClipboardCheck className="text-teal-700" size={20}/><div><h4 className="text-sm font-bold text-slate-900">Pending Approvals</h4><p className="text-xs text-slate-600">{pending ? `${pending} approval${pending > 1 ? 's' : ''} awaiting your confirmation` : 'Nothing waiting for you'}</p></div></Link>
      <div className="tile flex items-start gap-3"><UserRound className="text-teal-700" size={20}/><div className="min-w-0 flex-1"><h4 className="text-sm font-bold text-slate-900">Your {project.contact?.role ?? 'Project Manager'}</h4><p className="text-xs text-slate-600">{project.contact ? `${project.contact.name} · ${project.contact.email}` : 'Contact your assigned manager'}</p></div>{project.contact?.phone && <a href={`tel:${project.contact.phone}`} className="text-teal-700" aria-label="Call"><Phone size={18}/></a>}</div>
    </div>
  </>
}
