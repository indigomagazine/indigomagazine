import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute('/Issues/genesis')({
  component: RouteComponent,
})

function RouteComponent() {
  return <Outlet />
}
