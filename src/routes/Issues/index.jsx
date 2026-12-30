import { createFileRoute } from "@tanstack/react-router";
import { IssuesHub } from "../../components/IssueArticles/Hub/IssuesHub";
import { issues } from "../../data/issues/issues";

export const Route = createFileRoute("/Issues/")({
  component: IssuesHubPage,
});

function IssuesHubPage() {
  return <IssuesHub issues={issues} />;
}
