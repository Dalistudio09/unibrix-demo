import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DemoFrame } from "@/components/demo-frame";
import { AppProviders } from "@/demos/aroma/components/providers";
import { Shell } from "@/demos/aroma/components/shell";
import "@/demos/aroma/theme.css";

export const Route = createFileRoute("/aroma")({
  component: Layout,
});

function Layout() {
  return (
    <DemoFrame slug="aroma" telegramBack>
      <AppProviders>
        <Shell>
          <Outlet />
        </Shell>
      </AppProviders>
    </DemoFrame>
  );
}
