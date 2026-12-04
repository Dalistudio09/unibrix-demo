import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dent/admin")({
  component: () => <Outlet />,
});
