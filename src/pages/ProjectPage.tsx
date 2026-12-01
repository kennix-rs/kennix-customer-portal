import { Card } from '../components/ui'
import { useAccount } from '../contexts/AccountContext'
import { formatDate } from '../lib/utils'

/** Document §4: basic project information (no internal planning). */
export function ProjectPage() {
  const { account, project } = useAccount()
  if (!account || !project) return null
  const rows: [string, string][] = [
    ['Project ID', project.projectId], ['Customer name', account.customer.name], ['Project location', project.location], ['Plot area', project.plotArea || '—'],
    ['Total built-up area', project.builtUpArea || '—'], ['Number of floors', project.floors || '—'], ['Selected construction package', project.package || '—'],
    ['Contractor', project.contractor || 'To be confirmed'], ['Project start date', project.startDate ? formatDate(project.startDate) : 'Construction not started yet'],
    ['Expected completion date', project.expectedCompletion ? formatDate(project.expectedCompletion) : 'After the construction schedule'],
    ['Assigned Project Manager', project.contact?.role === 'Project Manager' ? project.contact.name : `Not yet: your architect is ${project.architect}`],
  ]
  return <>
    <h2 className="text-2xl font-bold text-[#173d2f]">My Project</h2>
    <Card className="mt-4"><dl className="divide-y divide-slate-100">{rows.map(([label, value]) => <div key={label} className="grid gap-1 px-5 py-3 sm:grid-cols-[220px_1fr]"><dt className="text-sm text-slate-500">{label}</dt><dd className="text-sm font-semibold text-slate-900">{value}</dd></div>)}</dl></Card>
  </>
}
