import { createFileRoute } from "@tanstack/react-router";
import SoulSearching from "../../../components/IssueArticles/genesis/soul-searching/Soul_Searching";

export const Route = createFileRoute("/Issues/genesis/soul-searching")({
  component: RouteComponent,
});

function RouteComponent() {
  return <SoulSearching />;
}