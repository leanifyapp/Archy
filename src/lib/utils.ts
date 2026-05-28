import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateId() {
  return Math.random().toString(36).slice(2, 11)
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-SE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export const TOGAF_LAYERS = [
  { id: 'business', label: 'Business Architecture', color: '#3b82f6', bg: '#1e3a8a22' },
  { id: 'application', label: 'Application Architecture', color: '#10b981', bg: '#06402022' },
  { id: 'data', label: 'Data Architecture', color: '#f59e0b', bg: '#78350022' },
  { id: 'technology', label: 'Technology Architecture', color: '#8b5cf6', bg: '#2e1a6522' },
] as const

export const ARCHIMATE_ELEMENTS = {
  business: [
    { type: 'businessProcess', label: 'Business Process', icon: '⬡' },
    { type: 'businessFunction', label: 'Business Function', icon: '⬢' },
    { type: 'businessRole', label: 'Business Role', icon: '👤' },
    { type: 'businessObject', label: 'Business Object', icon: '📄' },
    { type: 'businessService', label: 'Business Service', icon: '🔧' },
  ],
  application: [
    { type: 'appComponent', label: 'Application Component', icon: '□' },
    { type: 'appFunction', label: 'Application Function', icon: '◈' },
    { type: 'appInterface', label: 'Application Interface', icon: '⟷' },
    { type: 'appService', label: 'Application Service', icon: '⚙' },
    { type: 'dataObject', label: 'Data Object', icon: '🗄' },
  ],
  data: [
    { type: 'dataEntity', label: 'Data Entity', icon: '◻' },
    { type: 'dataStore', label: 'Data Store', icon: '🗃' },
    { type: 'dataFlow', label: 'Data Flow', icon: '→' },
    { type: 'dataModel', label: 'Data Model', icon: '📊' },
  ],
  technology: [
    { type: 'techNode', label: 'Technology Node', icon: '🖥' },
    { type: 'techService', label: 'Technology Service', icon: '⚡' },
    { type: 'techInterface', label: 'Tech Interface', icon: '🔌' },
    { type: 'artifact', label: 'Artifact', icon: '📦' },
    { type: 'network', label: 'Network', icon: '🌐' },
  ],
} as const
