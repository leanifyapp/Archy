import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Node, Edge } from 'reactflow'
import type { Project, Gap, InformationFlow, Requirement, RFPItem } from '@/types'
import { generateId } from '@/lib/utils'

// Seed data
const SEED_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'Arbetsförmedlingen – Economy Landscape',
    client: 'Arbetsförmedlingen',
    description: 'Modernize and streamline economy processes and systems. Develop future target image and target architecture for the Economy Landscape.',
    status: 'active',
    refNumber: '306812-1',
    tags: ['TOGAF', 'Finance', 'Integration', 'SAP'],
    createdAt: '2025-01-15T08:00:00Z',
    updatedAt: '2025-05-20T14:30:00Z',
    architecture: { nodes: [], edges: [] },
    asIsProcess: { nodes: [], edges: [] },
    toBeProcess: { nodes: [], edges: [] },
    gaps: [
      { id: 'g1', area: 'ERP Core', currentState: 'Legacy SAP ECC 6.0 with heavy customization', targetState: 'SAP S/4HANA Cloud – standard processes', gap: 'Custom code cleanup + migration to standard; ~850 custom objects identified', priority: 'critical', status: 'open', owner: 'Sara L.' },
      { id: 'g2', area: 'Reporting', currentState: 'Manual Excel-based financial reporting', targetState: 'Real-time BI via SAP Analytics Cloud', gap: 'No centralised data warehouse; multiple unconnected data silos', priority: 'high', status: 'in-progress', owner: 'Marcus T.' },
      { id: 'g3', area: 'Integrations', currentState: '47 point-to-point integrations', targetState: 'API-first integration platform (MuleSoft/BTP)', gap: 'No integration governance or middleware; brittle point-to-point connections', priority: 'high', status: 'open' },
      { id: 'g4', area: 'Master Data', currentState: 'Duplicate vendor/customer records across systems', targetState: 'Centralised MDM solution', gap: 'No MDM governance; data quality issues causing reconciliation effort', priority: 'medium', status: 'open', owner: 'Anna K.' },
    ],
    integrations: { nodes: [], edges: [] },
    informationFlows: [
      { id: 'if1', name: 'Vendor Invoice Flow', sourceSystem: 'Leverantörsportal', targetSystem: 'SAP ECC', dataType: 'Invoice XML', frequency: 'Real-time', format: 'EDIFACT/XML', sensitivity: 'confidential', status: 'active' },
      { id: 'if2', name: 'Payroll Export', sourceSystem: 'HR System (Workday)', targetSystem: 'SAP ECC', dataType: 'Payroll data', frequency: 'Monthly', format: 'CSV/IDOC', sensitivity: 'restricted', status: 'active' },
      { id: 'if3', name: 'GL to BI', sourceSystem: 'SAP ECC', targetSystem: 'Business Objects', dataType: 'General Ledger', frequency: 'Nightly', format: 'Flat file', sensitivity: 'internal', status: 'deprecated' },
    ],
    requirements: [
      { id: 'r1', refId: 'REQ-001', category: 'functional', title: 'Standard Finance Processes', description: 'Implement standard AP/AR/GL processes without custom code', priority: 'must', source: 'Business Architecture Review', status: 'approved' },
      { id: 'r2', refId: 'REQ-002', category: 'integration', title: 'API Gateway for all integrations', description: 'All system integrations must go through central API gateway', priority: 'must', source: 'IT Architecture Board', status: 'approved' },
      { id: 'r3', refId: 'REQ-003', category: 'security', title: 'GDPR compliance for financial data', description: 'All personal data in financial systems must meet GDPR requirements', priority: 'must', source: 'Legal & Compliance', status: 'draft' },
      { id: 'r4', refId: 'REQ-004', category: 'non-functional', title: 'System availability 99.9%', description: 'Core financial systems must maintain 99.9% uptime', priority: 'should', source: 'SLA Requirements', status: 'approved' },
    ],
    rfpItems: [
      { id: 'rfp1', type: 'rfp', title: 'SAP S/4HANA Implementation Partner', issuer: 'Arbetsförmedlingen IT', deadline: '2025-09-01', status: 'evaluating', description: 'Select implementation partner for S/4HANA cloud migration', requirements: ['TOGAF certified', 'SAP Gold Partner', 'Public sector experience'], estimatedValue: '45-65 MSEK', createdAt: '2025-05-01T08:00:00Z' },
      { id: 'rfi1', type: 'rfi', title: 'Integration Platform Solutions', issuer: 'Arbetsförmedlingen IT', status: 'identified', description: 'Evaluate iPaaS options: MuleSoft vs SAP BTP vs Azure Integration Services', requirements: ['REST/SOAP support', 'Event streaming', 'On-premise connector'], createdAt: '2025-04-15T08:00:00Z' },
    ],
  },
]

interface ProjectState {
  projects: Project[]
  currentProjectId: string | null
  getCurrentProject: () => Project | null
  setCurrentProject: (id: string) => void
  createProject: (data: Partial<Project>) => Project
  updateProject: (id: string, data: Partial<Project>) => void
  deleteProject: (id: string) => void
  updateArchitecture: (id: string, nodes: Node[], edges: Edge[]) => void
  updateAsIsProcess: (id: string, nodes: Node[], edges: Edge[]) => void
  updateToBeProcess: (id: string, nodes: Node[], edges: Edge[]) => void
  updateGaps: (id: string, gaps: Gap[]) => void
  updateIntegrations: (id: string, nodes: Node[], edges: Edge[]) => void
  updateInformationFlows: (id: string, flows: InformationFlow[]) => void
  updateRequirements: (id: string, requirements: Requirement[]) => void
  updateRFPItems: (id: string, items: RFPItem[]) => void
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      projects: SEED_PROJECTS,
      currentProjectId: 'proj-1',

      getCurrentProject: () => {
        const { projects, currentProjectId } = get()
        return projects.find((p) => p.id === currentProjectId) ?? null
      },

      setCurrentProject: (id) => set({ currentProjectId: id }),

      createProject: (data) => {
        const project: Project = {
          id: generateId(),
          name: data.name ?? 'New Project',
          client: data.client ?? '',
          description: data.description ?? '',
          status: data.status ?? 'planning',
          refNumber: data.refNumber,
          tags: data.tags ?? [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          architecture: { nodes: [], edges: [] },
          asIsProcess: { nodes: [], edges: [] },
          toBeProcess: { nodes: [], edges: [] },
          gaps: [],
          integrations: { nodes: [], edges: [] },
          informationFlows: [],
          requirements: [],
          rfpItems: [],
        }
        set((s) => ({ projects: [...s.projects, project] }))
        return project
      },

      updateProject: (id, data) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p
          ),
        })),

      deleteProject: (id) =>
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
          currentProjectId: s.currentProjectId === id ? null : s.currentProjectId,
        })),

      updateArchitecture: (id, nodes, edges) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, architecture: { nodes, edges } } : p
          ),
        })),

      updateAsIsProcess: (id, nodes, edges) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, asIsProcess: { nodes, edges } } : p
          ),
        })),

      updateToBeProcess: (id, nodes, edges) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, toBeProcess: { nodes, edges } } : p
          ),
        })),

      updateGaps: (id, gaps) =>
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, gaps } : p)),
        })),

      updateIntegrations: (id, nodes, edges) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, integrations: { nodes, edges } } : p
          ),
        })),

      updateInformationFlows: (id, informationFlows) =>
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, informationFlows } : p)),
        })),

      updateRequirements: (id, requirements) =>
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, requirements } : p)),
        })),

      updateRFPItems: (id, rfpItems) =>
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, rfpItems } : p)),
        })),
    }),
    { name: 'archy-projects' }
  )
)
