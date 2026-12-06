import { createFileRoute } from '@tanstack/react-router'
import GenesisPage from '../../../components/IssueArticles/genesis/genesisPage'

export const Route = createFileRoute('/Issues/genesis/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <GenesisPage />
}
