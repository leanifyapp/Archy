import { useParams } from 'react-router-dom'
import { Requirements } from '@/components/requirements/Requirements'

export function RequirementsTab() {
  const { id } = useParams<{ id: string }>()
  if (!id) return null
  return <Requirements projectId={id} />
}
