import { Status } from '../components/account'
import { Card } from '../components/ui'
import { useAccount } from '../contexts/AccountContext'
import { formatDate, rupees } from '../lib/utils'

/** Document §8: the approved cost, what is paid, the milestone schedule and receipts (no internal costing). */
export function PaymentsPage() {
  const { project } = useAccount()
  if (!project) return null
  const m = project.payments
  const rows: [string, string][] = [['Total approved project value', rupees(m.totalValue)], ['Approved additional cost', rupees(m.additionalCost)], ['Total amount paid', rupees(m.paid)], ['Outstanding amount', rupees(m.outstanding)], ['Frozen amount included in paid amount', rupees(m.frozen)], ['Construction payments made', rupees(m.constructionPaid)]]
  return <>
    <h2 className="text-2xl font-bold text-[#173d2f]">Payments</h2>
    <Card className="mt-4"><div className="section-title"><div><h2>Financial summary</h2></div></div>{rows.map(([label, value]) => <div key={label} className="metric-row"><div><span className="text-sm text-slate-700">{label}</span></div><strong className="text-sm text-slate-900">{value}</strong></div>)}
      {m.nextMilestone && <div className="metric-row bg-teal-50/50"><div><strong className="text-sm text-slate-900">Next payment milestone: {m.nextMilestone.name}</strong></div><span className="text-sm font-bold">{rupees(m.nextMilestone.amount)} – {m.nextMilestone.status}</span></div>}
    </Card>
    <Card className="mt-4"><div className="section-title"><div><h2>Milestone-wise payment schedule</h2><p>Payment requests follow verified construction milestones</p></div></div>
      <div className="table-wrap"><table className="data-table" style={{ minWidth: 560 }}><thead><tr><th>Milestone</th><th>%</th><th>Amount</th><th>Status</th></tr></thead><tbody>{m.schedule.map(row => <tr key={row.name}><td>{row.name}</td><td>{row.percent}%</td><td>{rupees(row.amount)}</td><td><Status value={row.status}/></td></tr>)}</tbody></table></div>
    </Card>
    <Card className="mt-4"><div className="section-title"><div><h2>Payment history, invoices and receipts</h2></div></div>
      {m.history.length === 0 ? <p className="p-5 text-sm text-slate-500">No payments yet.</p> : m.history.map((row, i) => <div key={i} className="metric-row"><div><strong className="text-sm text-slate-800">{row.description}</strong><span className="block text-xs text-slate-500">{formatDate(row.date)}{row.reference ? ` · receipt ${row.reference}` : ''}</span></div><strong className="text-sm">{rupees(row.amount)}</strong></div>)}
    </Card>
  </>
}
