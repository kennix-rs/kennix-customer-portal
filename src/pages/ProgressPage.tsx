import { Camera } from 'lucide-react'
import { Status } from '../components/account'
import { FileChip } from '../components/files'
import { Card, Progress } from '../components/ui'
import { useAccount } from '../contexts/AccountContext'
import { formatDate } from '../lib/utils'

/** Document §6 and §11: the 10 construction stages, verified site photographs and the journey tracker. */
export function ProgressPage() {
  const { project } = useAccount()
  if (!project) return null
  return <>
    <h2 className="text-2xl font-bold text-[#173d2f]">Project Progress</h2>
    <Card className="mt-4 p-5"><p className="text-sm text-slate-600">Overall construction progress</p><p className="mt-1 text-3xl font-bold text-[#2f8a5f]">{project.progress}%</p><div className="mt-3"><Progress value={project.progress}/></div></Card>
    <div className="mt-4 grid gap-3">{project.stages.map(stage => <Card key={stage.name} className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-sm text-slate-900">{stage.name}</strong><Status value={stage.status}/></div>
      {stage.status !== 'Upcoming' && <div className="mt-2"><Progress value={stage.percent}/><p className="mt-1 text-xs text-slate-500">{stage.percent}% complete{stage.expectedCompletion ? ` · expected ${formatDate(stage.expectedCompletion)}` : ''}</p></div>}
      {stage.status === 'Upcoming' && stage.expectedCompletion && <p className="mt-1 text-xs text-slate-500">Expected completion {formatDate(stage.expectedCompletion)}</p>}
      {stage.update && <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-700"><strong>Project Manager’s update ({formatDate(stage.update.date)}):</strong> {stage.update.text}</p>}
      {stage.photos.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{stage.photos.map((photo, index) => <span key={`${photo.id || photo.name}-${index}`} className="inline-flex items-center rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px]"><FileChip file={photo} icon={<Camera size={13} className="shrink-0"/>}/></span>)}</div>}
      {stage.status !== 'Upcoming' && <p className="mt-2 text-xs text-slate-500">Quality clearance: <Status value={stage.quality}/></p>}
    </Card>)}</div>
    <Card className="mt-6"><div className="section-title"><div><h2>Customer journey tracker</h2></div></div>
      {project.journey.map(step => <div key={step.name} className="metric-row"><div><strong className="text-sm text-slate-800">{step.name}</strong></div><Status value={step.status}/></div>)}
    </Card>
  </>
}
