import { useParams } from 'react-router-dom'
import { InformationFlows } from '@/components/information/InformationFlows'

export function InformationTab() {
  const { id } = useParams<{ id: string }>()
  if (!id) return null
  return <InformationFlows projectId={id} />
}
