import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Bell, ClipboardCheck, CreditCard, FileText, Hammer, Headphones, Home, LayoutDashboard, LogOut, ShieldCheck, User, UserCircle } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useAccount } from './contexts/AccountContext'
import { formatDate } from './lib/utils'
import { DashboardPage } from './pages/DashboardPage'
import { DesignsPage } from './pages/DesignsPage'
import { DocumentsPage } from './pages/DocumentsPage'
import { LoginPage } from './pages/LoginPage'
import { PaymentsPage } from './pages/PaymentsPage'
import { ProfilePage } from './pages/ProfilePage'
import { ProgressPage } from './pages/ProgressPage'
import { ProjectPage } from './pages/ProjectPage'
import { QualityPage } from './pages/QualityPage'
import { SupportPage } from './pages/SupportPage'

const MENU = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/project', label: 'My Project', icon: Home },
  { to: '/designs', label: 'Design & Approvals', icon: ClipboardCheck },
  { to: '/progress', label: 'Project Progress', icon: Hammer },
  { to: '/quality', label: 'Quality Assurance', icon: ShieldCheck },
  { to: '/payments', label: 'Payments', icon: CreditCard },
  { to: '/documents', label: 'Documents', icon: FileText },
  { to: '/support', label: 'Customer Support', icon: Headphones },
]

function Layout({ children }: { children: ReactNode }) {
  const { account, project, selectProject, signOut } = useAccount()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const notices = project?.notifications ?? []
  const link = ({ isActive }: { isActive: boolean }) => (isActive ? 'active' : '')
  const out = () => { signOut(); navigate('/login') }
  return <div className="min-h-screen">
    <header className="account-header">
      <div className="account-brand"><h1><img src="/kennix-wordmark.png" alt="KENNIX" className="account-wordmark"/></h1><p>Connecting People, Creating Places Together.</p></div>
      <div className="ml-auto flex items-center gap-1">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger className="relative grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/10" aria-label={`Notifications (${notices.length})`}><Bell size={19}/>{notices.length > 0 && <span className="notification-dot" style={{ borderColor: '#173d2f' }}/>}</DropdownMenu.Trigger>
          <DropdownMenu.Portal><DropdownMenu.Content className="dropdown-content max-h-[70vh] w-[min(92vw,340px)] overflow-auto" align="end" sideOffset={8}>
            <p className="px-3 py-2 text-xs font-bold text-slate-700">Notifications</p>
            {notices.length === 0 && <p className="px-3 pb-3 text-xs text-slate-500">You're all caught up.</p>}
            {notices.map((notice, i) => <DropdownMenu.Item key={i} className="notification-item" onSelect={() => navigate(notice.kind === 'approval' ? '/designs' : notice.kind === 'support' ? '/support' : notice.kind === 'payment' ? '/payments' : '/progress')}><div><strong>{notice.text}</strong>{notice.at && <p>{formatDate(notice.at)}</p>}</div></DropdownMenu.Item>)}
          </DropdownMenu.Content></DropdownMenu.Portal>
        </DropdownMenu.Root>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/10" aria-label="Profile"><UserCircle size={21}/></DropdownMenu.Trigger>
          <DropdownMenu.Portal><DropdownMenu.Content className="dropdown-content w-60" align="end" sideOffset={8}>
            <div className="px-3 py-2"><p className="text-sm font-semibold text-slate-900">{account?.customer.name}</p><p className="text-xs text-slate-500">{account?.customer.email}</p></div>
            <DropdownMenu.Item className="dropdown-item" onSelect={() => navigate('/profile')}><User size={15}/> My Profile</DropdownMenu.Item>
            <DropdownMenu.Item className="dropdown-item text-red-600" onSelect={out}><LogOut size={15}/> Logout</DropdownMenu.Item>
          </DropdownMenu.Content></DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
    <nav className="mobile-tabs" aria-label="My account">{MENU.map(item => <NavLink key={item.to} to={item.to} end className={link}>{item.label}</NavLink>)}</nav>
    <div className="account-shell">
      <aside className="account-nav" aria-label="My account">
        <p className="label">My account</p>
        {MENU.map(item => <NavLink key={item.to} to={item.to} end className={link}><item.icon size={16}/>{item.label}</NavLink>)}
        <div className="my-4 border-t border-slate-200"/>
        <NavLink to="/profile" className={link}><User size={16}/>My Profile</NavLink>
        <button onClick={out}><LogOut size={16}/>Logout</button>
      </aside>
      <main className="account-main">
        {account && account.projects.length > 1 && <label className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">Project <select className="input w-auto" value={project?.journeyId} onChange={e => selectProject(e.target.value)}>{account.projects.map(p => <option key={p.journeyId} value={p.journeyId}>{p.projectId}</option>)}</select></label>}
        {account && !project ? <p className="text-sm text-slate-600">Your project page opens once your booking is confirmed.</p> : children}
      </main>
    </div>
  </div>
}

function Protected({ children }: { children: ReactNode }) {
  const { signedIn, account } = useAccount()
  if (!signedIn) return <Navigate to="/login" replace/>
  return <Layout>{account ? children : <p className="text-sm text-slate-500">Loading your project…</p>}</Layout>
}

export default function App() {
  return <Routes>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/" element={<Protected><DashboardPage/></Protected>}/>
    <Route path="/project" element={<Protected><ProjectPage/></Protected>}/>
    <Route path="/designs" element={<Protected><DesignsPage/></Protected>}/>
    <Route path="/progress" element={<Protected><ProgressPage/></Protected>}/>
    <Route path="/quality" element={<Protected><QualityPage/></Protected>}/>
    <Route path="/payments" element={<Protected><PaymentsPage/></Protected>}/>
    <Route path="/documents" element={<Protected><DocumentsPage/></Protected>}/>
    <Route path="/support" element={<Protected><SupportPage/></Protected>}/>
    <Route path="/profile" element={<Protected><ProfilePage/></Protected>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>
}
