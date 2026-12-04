import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DemoFrame } from "@/components/demo-frame";
import "@/demos/lumi/theme.css";

export const Route = createFileRoute("/lumi")({
  component: Layout,
});

function Layout() {
  return (
    <DemoFrame slug="lumi">
      <Outlet />
    </DemoFrame>
  );
}
