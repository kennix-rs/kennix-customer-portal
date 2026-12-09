import { Badge } from './ui'

const TONE: Record<string, string> = {
  Completed: 'green', Verified: 'green', Approved: 'green', Available: 'green', Paid: 'green', 'Technical design completed': 'green', Closed: 'slate', Resolved: 'green',
  'In progress': 'teal', 'Under Inspection': 'amber', Due: 'amber', 'Awaiting your approval': 'amber', 'Please confirm the resolution': 'amber', 'Waiting for your reply': 'amber',
  'Rectification in Progress': 'red', Overdue: 'red', Reopened: 'orange', 'Changes requested: the architect is revising': 'orange', Upcoming: 'slate', 'Not yet available': 'slate', 'In design': 'blue', Received: 'blue', 'Assigned to our team': 'violet',
}
export function Status({ value }: { value: string }) { return <Badge tone={TONE[value] ?? 'blue'}>{value}</Badge> }

/** A placeholder elevation of the approved design (the document's "replace with the customer’s actual design"). */
export function Elevation({ caption }: { caption?: string }) {
  return <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-[#e8f1ec] to-[#f7faf8]">
    <svg viewBox="0 0 640 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Approved 3D elevation of your home" className="block h-48 w-full sm:h-60">
      <defs><linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#dbe9e2"/><stop offset="1" stopColor="#f4f8f5"/></linearGradient><linearGradient id="wood" x1="0" x2="1"><stop offset="0" stopColor="#8a5a36"/><stop offset="1" stopColor="#b07b4f"/></linearGradient></defs>
      <rect width="640" height="300" fill="url(#sky)"/>
      <ellipse cx="90" cy="232" rx="60" ry="40" fill="#9fc3a9"/><ellipse cx="560" cy="226" rx="70" ry="46" fill="#9fc3a9"/>
      <rect x="150" y="70" width="350" height="12" fill="#173d2f"/>
      <rect x="160" y="82" width="330" height="70" fill="#ffffff" stroke="#d6dfda"/>
      <rect x="400" y="60" width="72" height="170" fill="url(#wood)"/>
      <rect x="175" y="95" width="120" height="44" fill="#9db7c7" stroke="#5d7586"/><line x1="235" x2="235" y1="95" y2="139" stroke="#5d7586"/>
      <rect x="310" y="95" width="70" height="44" fill="#9db7c7" stroke="#5d7586"/>
      <rect x="170" y="148" width="250" height="8" fill="#173d2f"/><line x1="175" x2="410" y1="140" y2="140" stroke="#cfd8d3" strokeWidth="3"/>
      <rect x="140" y="156" width="290" height="80" fill="#f6f7f5" stroke="#d6dfda"/>
      <rect x="160" y="172" width="150" height="56" fill="#a8c1d1" stroke="#5d7586"/><line x1="210" x2="210" y1="172" y2="228" stroke="#5d7586"/><line x1="260" x2="260" y1="172" y2="228" stroke="#5d7586"/>
      <rect x="330" y="176" width="46" height="60" fill="#6b4a33"/><circle cx="368" cy="208" r="2.5" fill="#e8c47a"/>
      <rect x="120" y="236" width="400" height="8" fill="#c9d4ce"/><rect x="0" y="244" width="640" height="56" fill="#b9d0c0"/>
    </svg>
    {caption && <figcaption className="px-4 pb-3 pt-1 text-[11px] text-slate-500">{caption}</figcaption>}
  </figure>
}
