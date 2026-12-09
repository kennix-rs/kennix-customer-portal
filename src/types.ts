/**
 * The customer's own KENNIX account ("Customer CRM" document, Phase 1): a simple, transparent view of the
 * project (stage, progress, quality, payments, approvals, documents) and support requests the customer
 * can raise and track. Detailed operations stay in KENNIX's internal CRM.
 */

/** A file the customer can see; one with an id opens through a five-minute link (CRM corrections, item 10). */
export interface FileRef { name: string; id: string }
export interface StageRow { name: string; status: string; percent: number; expectedCompletion: string; photos: FileRef[]; update: { text: string; date: string } | null; quality: string }
/** One payment in the schedule (CRM corrections 2: Finance raises it, sets its due date and reminds the customer). */
export interface MilestoneRow {
  key: string; name: string; percent: number; amount: number
  /** What is still to pay on it. */
  balance: number
  status: 'Paid' | 'Due' | 'Overdue' | 'Upcoming'; paidAt: string
  /** When Finance expects a raised payment, and the planned date of an upcoming milestone. */
  dueOn: string; tentativeOn: string
  /** What raises the payment (a cleared stage, the agreement, the acceptance). */
  trigger: string
  /** From five days before the due date until Finance confirms it, the customer is reminded. */
  reminder: boolean
}
export interface PendingApproval { id: string; title: string; description: string; since: string; files?: FileRef[] }
export interface Contact { role: string; name: string; email: string; phone: string }

export interface SupportRequest {
  number: string
  subject: string
  category: string
  description: string
  status: string
  step: number
  steps: string[]
  team: string
  raisedAt: string
  nextUpdate: string | null
  escalated: boolean
  resolution: string
  updates: { text: string; at: string; from: 'You' | 'KENNIX' }[]
  feedback: { rating: number; label: string; resolved: boolean; comment: string; at: string } | null
  canConfirm: boolean
  canGiveFeedback: boolean
  attachments: string[]
}

export interface Notice { kind: 'approval' | 'support' | 'payment' | 'progress'; text: string; at: string }

export interface Project {
  projectId: string
  journeyId: string
  customer: { name: string; mobile: string; email: string; location: string; city: string; state: string; pincode: string }
  location: string
  plotArea: string
  builtUpArea: string
  floors: string
  package: string
  propertyType: string
  contractor: string
  architect: string
  startDate: string
  expectedCompletion: string
  contact: Contact | null
  progress: number
  currentStage: string
  stageStatus: string
  journey: { name: string; status: string }[]
  stages: StageRow[]
  quality: {
    summary: { inspections: number; cleared: number; underReview: number }
    categories: { name: string; status: string }[]
    inspections: { stage: string; date: string; status: string; summary: string; photos: FileRef[]; report: FileRef[] }[]
    latestUpdate: string
    status: string
  }
  payments: {
    totalValue: number; additionalCost: number; paid: number; frozen: number; constructionPaid: number; outstanding: number
    schedule: MilestoneRow[]; nextMilestone: MilestoneRow | null; history: { date: string; description: string; amount: number; reference: string }[]
  }
  designs: { items: { name: string; status: string; files: FileRef[] }[]; options: { name: string; area: string; chosen: boolean }[]; pendingApprovals: PendingApproval[]; approvedChanges: { id: string; description: string; cost: number; approvedOn: string }[]; elevation: string }
  documents: { name: string; status: string; files: FileRef[] }[]
  latestUpdate: { text: string; date: string } | null
  warranty: { startsOn: string; endsOn: string } | null
  closed: boolean
  support: { csm: Contact | null; tickets: SupportRequest[] }
  notifications: Notice[]
}

export interface Account {
  customer: { name: string; code: string; email: string; mobile: string; city: string }
  projects: Project[]
  categories: string[]
  ratings: string[]
}

export interface Challenge { email: string; expiresAt: number; resendAt: number; previewCode?: string }
export interface Session { email: string; token: string; expiresAt: number }
