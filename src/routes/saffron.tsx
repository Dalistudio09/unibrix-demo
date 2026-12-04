import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DemoFrame } from "@/components/demo-frame";
import "@/demos/saffron/theme.css";

export const Route = createFileRoute("/saffron")({
  component: Layout,
});

function Layout() {
  return (
    <DemoFrame slug="saffron">
      <Outlet />
    </DemoFrame>
  );
}
