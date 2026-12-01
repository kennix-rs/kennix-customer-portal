import { Status } from '../components/account'
import { Card } from '../components/ui'
import { useAccount } from '../contexts/AccountContext'
import { formatDate } from '../lib/utils'

const MEANING: [string, string][] = [['Verified', 'Quality inspection completed and cleared'], ['Under Inspection', 'Quality verification in progress'], ['Rectification in Progress', 'Contractor is addressing identified observations'], ['Upcoming', 'Inspection not yet due']]

/** Document §7: quality verification in simple words; significant issues are still shown. */
export function QualityPage() {
  const { project } = useAccount()
  if (!project) return null
  const q = project.quality
  return <>
    <h2 className="text-2xl font-bold text-[#173d2f]">Quality Assurance</h2>
    <p className="mt-1 text-sm text-slate-600">Every construction stage is inspected by a designated KENNIX Quality Engineer before the next one starts.</p>
    <dl className="mt-4 grid gap-3 sm:grid-cols-3"><div className="tile"><dt>Inspections</dt><dd>{q.summary.inspections}</dd></div><div className="tile"><dt>Cleared</dt><dd className="text-[#2f8a5f]">{q.summary.cleared}</dd></div><div className="tile"><dt>Under review</dt><dd>{q.summary.underReview}</dd></div></dl>
    {q.latestUpdate && <Card className="mt-4 p-5"><p className="text-xs font-bold uppercase text-slate-500">Latest quality update</p><p className="mt-1 text-sm text-slate-800">{q.latestUpdate}</p></Card>}
    <Card className="mt-4"><div className="section-title"><div><h2>Quality by category</h2></div></div>{q.categories.map(c => <div key={c.name} className="metric-row"><div><strong className="text-sm text-slate-800">{c.name}</strong></div><Status value={c.status}/></div>)}</Card>
    <Card className="mt-4"><div className="section-title"><div><h2>Inspections</h2></div></div>
      {q.inspections.length === 0 ? <p className="p-5 text-sm text-slate-500">Inspections start with construction.</p> : q.inspections.map((i, n) => <div key={n} className="border-b border-slate-100 p-4 last:border-0"><div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-sm text-slate-900">{i.stage} · {formatDate(i.date)}</strong><Status value={i.status}/></div><p className="mt-1 text-sm text-slate-700">{i.summary}</p>{(i.photos.length > 0 || i.report) && <p className="mt-1 text-xs text-slate-500">{[...i.photos, i.report].filter(Boolean).join(' · ')}</p>}</div>)}
    </Card>
    <Card className="mt-4"><div className="section-title"><div><h2>What the statuses mean</h2></div></div>{MEANING.map(([status, meaning]) => <div key={status} className="metric-row"><Status value={status}/><span className="text-xs text-slate-600">{meaning}</span></div>)}</Card>
  </>
}
