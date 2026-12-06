import { createFileRoute } from "@tanstack/react-router";
import Ultima from "../../../components/IssueArticles/genesis/ultima/Ultima";

export const Route = createFileRoute("/Issues/genesis/ultima")({
  component: RouteComponent,
});

function RouteComponent() {
  return <Ultima />;
}
