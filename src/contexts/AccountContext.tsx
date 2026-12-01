import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AccountError, accountService } from '../services/accountService'
import type { Account, Project } from '../types'
import { useToast } from './ToastContext'

const PROJECT_KEY = 'kennix.customer-account.project.v1'

interface AccountValue {
  signedIn: boolean
  account: Account | null
  project: Project | null
  selectProject: (journeyId: string) => void
  refresh: () => Promise<void>
  signedInNow: () => Promise<void>
  signOut: () => void
  /** Runs one action, shows its result, then reloads. */
  run: (action: () => Promise<unknown>, success: string) => Promise<boolean>
}
const AccountContext = createContext<AccountValue | null>(null)

export function AccountProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast()
  const [signedIn, setSignedIn] = useState(() => accountService.isSignedIn())
  const [account, setAccount] = useState<Account | null>(null)
  const [selected, setSelected] = useState(() => localStorage.getItem(PROJECT_KEY) ?? '')
  const refresh = useCallback(async () => {
    try {
      setAccount(await accountService.getAccount())
    } catch (error) {
      if (error instanceof AccountError && (error.code === 'not_signed_in' || error.code === 'session_expired')) { accountService.signOut(); setSignedIn(false); setAccount(null) }
      else throw error
    }
  }, [])
  useEffect(() => { if (signedIn) void refresh() }, [signedIn, refresh])
  const run = useCallback(async (action: () => Promise<unknown>, success: string) => {
    try {
      await action()
      toast(success)
      return true
    } catch (error) {
      const missing = error instanceof AccountError ? error.missing : undefined
      toast(error instanceof Error ? error.message : 'Something went wrong', missing?.join(' · '), 'error')
      return false
    } finally {
      await refresh()
    }
  }, [refresh, toast])
  const project = account?.projects.find(p => p.journeyId === selected) ?? account?.projects[0] ?? null
  const value = useMemo<AccountValue>(() => ({
    signedIn, account, project, refresh, run,
    selectProject: (journeyId: string) => { localStorage.setItem(PROJECT_KEY, journeyId); setSelected(journeyId) },
    signedInNow: async () => { setSignedIn(true) },
    signOut: () => { accountService.signOut(); setSignedIn(false); setAccount(null) },
  }), [signedIn, account, project, refresh, run])
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}

export function useAccount() {
  const value = useContext(AccountContext)
  if (!value) throw new Error('useAccount must be used within AccountProvider')
  return value
}
