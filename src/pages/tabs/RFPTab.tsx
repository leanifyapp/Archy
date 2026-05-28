import { useParams } from 'react-router-dom'
import { RFPWorkspace } from '@/components/rfp/RFPWorkspace'

export function RFPTab() {
  const { id } = useParams<{ id: string }>()
  if (!id) return null
  return <RFPWorkspace projectId={id} />
}
