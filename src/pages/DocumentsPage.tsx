import { Download, FileText } from 'lucide-react'
import { Status } from '../components/account'
import { Card } from '../components/ui'
import { useAccount } from '../contexts/AccountContext'

/** Document §9: authorised, customer-relevant versions, available as they are published. */
export function DocumentsPage() {
  const { project } = useAccount()
  if (!project) return null
  return <>
    <h2 className="text-2xl font-bold text-[#173d2f]">Documents</h2>
    <p className="mt-1 text-sm text-slate-600">Documents appear here as soon as they are approved and published. Downloads open the PDF; the preview keeps the file names only.</p>
    <Card className="mt-4">{project.documents.map((doc, i) => <div key={doc.name} className="metric-row items-start">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700"><FileText size={17}/></span>
      <div><strong className="text-sm text-slate-900">{i + 1}. {doc.name}</strong>{doc.files.map(file => <span key={file} className="mt-1 flex items-center gap-1.5 text-xs text-slate-600"><Download size={12}/>{file}</span>)}</div>
      <Status value={doc.status}/>
    </div>)}</Card>
  </>
}
