import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DemoFrame } from "@/components/demo-frame";
import "@/demos/forge/theme.css";

export const Route = createFileRoute("/forge")({
  component: Layout,
});

function Layout() {
  return (
    <DemoFrame slug="forge">
      <Outlet />
    </DemoFrame>
  );
}
