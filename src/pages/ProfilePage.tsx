import { Card } from '../components/ui'
import { useAccount } from '../contexts/AccountContext'
import { accountService, DATA_MODE } from '../services/accountService'

export function ProfilePage() {
  const { account, refresh } = useAccount()
  if (!account) return null
  const c = account.customer
  return <>
    <h2 className="text-2xl font-bold text-[#173d2f]">My Profile</h2>
    <Card className="mt-4"><dl className="divide-y divide-slate-100">{[['Name', c.name], ['Customer ID', c.code], ['Registered email', c.email], ['Registered mobile', c.mobile], ['City', c.city], ['Projects', account.projects.map(p => p.projectId).join(', ')]].map(([label, value]) => <div key={label} className="grid gap-1 px-5 py-3 sm:grid-cols-[200px_1fr]"><dt className="text-sm text-slate-500">{label}</dt><dd className="text-sm font-semibold text-slate-900">{value}</dd></div>)}</dl></Card>
    <p className="mt-3 text-xs text-slate-500">To correct your details, raise a General Query in Customer Support: your support executive updates them.</p>
    {DATA_MODE === 'local' && <button className="btn btn-secondary btn-sm mt-4" onClick={() => { accountService.reset(); void refresh() }}>Reset the preview data</button>}
  </>
}
