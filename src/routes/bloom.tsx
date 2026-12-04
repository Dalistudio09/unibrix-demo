import { createFileRoute } from "@tanstack/react-router";
import { DemoFrame } from "@/components/demo-frame";
import { AppProviders } from "@/demos/bloom/components/providers";
import { AppShell } from "@/demos/bloom/components/shell";
import "@/demos/bloom/theme.css";

export const Route = createFileRoute("/bloom")({
  component: Layout,
});

function Layout() {
  return (
    <DemoFrame slug="bloom">
      <AppProviders>
        <AppShell />
      </AppProviders>
    </DemoFrame>
  );
}
