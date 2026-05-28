import type { Node, Edge } from 'reactflow'

export type UserRole = 'admin' | 'architect' | 'client'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  avatar?: string
}

export type ProjectStatus = 'active' | 'planning' | 'review' | 'completed' | 'on-hold'

export interface Project {
  id: string
  name: string
  client: string
  description: string
  status: ProjectStatus
  createdAt: string
  updatedAt: string
  refNumber?: string
  tags: string[]
  architecture: ArchitectureData
  asIsProcess: DiagramData
  toBeProcess: DiagramData
  gaps: Gap[]
  integrations: DiagramData
  informationFlows: InformationFlow[]
  requirements: Requirement[]
  rfpItems: RFPItem[]
}

export interface ArchitectureData {
  nodes: Node[]
  edges: Edge[]
}

export interface DiagramData {
  nodes: Node[]
  edges: Edge[]
}

export interface Gap {
  id: string
  area: string
  currentState: string
  targetState: string
  gap: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  status: 'open' | 'in-progress' | 'resolved'
  owner?: string
  notes?: string
}

export interface InformationFlow {
  id: string
  name: string
  sourceSystem: string
  targetSystem: string
  dataType: string
  frequency: string
  format: string
  sensitivity: 'public' | 'internal' | 'confidential' | 'restricted'
  status: 'active' | 'planned' | 'deprecated'
  notes?: string
}

export interface Requirement {
  id: string
  refId: string
  category: 'functional' | 'non-functional' | 'integration' | 'security' | 'compliance'
  title: string
  description: string
  priority: 'must' | 'should' | 'could' | 'wont'
  source: string
  status: 'draft' | 'approved' | 'rejected' | 'implemented'
  acceptanceCriteria?: string
  notes?: string
}

export interface RFPItem {
  id: string
  type: 'rfp' | 'rfi'
  title: string
  issuer: string
  deadline?: string
  status: 'identified' | 'evaluating' | 'responding' | 'submitted' | 'won' | 'lost'
  description: string
  requirements: string[]
  notes?: string
  attachments?: string[]
  estimatedValue?: string
  createdAt: string
}
