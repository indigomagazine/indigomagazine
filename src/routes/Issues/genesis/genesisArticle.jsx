import { createFileRoute } from '@tanstack/react-router'
import GenesisArticle from '../../../components/IssueArticles/genesis/genesisArticle/genesisArticle'

export const Route = createFileRoute('/Issues/genesis/genesisArticle')({
  component: RouteComponent,
})

function RouteComponent() {
  return <GenesisArticle />
}
