import { useParams } from 'react-router-dom'
import { TOGAFCanvas } from '@/components/architecture/TOGAFCanvas'

export function ArchitectureTab() {
  const { id } = useParams<{ id: string }>()
  if (!id) return null
  return <div className="h-[calc(100vh-180px)]"><TOGAFCanvas projectId={id} /></div>
}
