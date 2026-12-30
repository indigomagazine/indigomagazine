import { createFileRoute } from "@tanstack/react-router";
import Primeval from "../../../components/IssueArticles/genesis/primeval/Primeval";

export const Route = createFileRoute("/Issues/genesis/primeval")({
  component: RouteComponent,
});

function RouteComponent() {
  return <Primeval />;
}