import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DemoFrame } from "@/components/demo-frame";
import { TelegramProvider } from "@/demos/relax/components/telegram-provider";
import "@/demos/relax/theme.css";

export const Route = createFileRoute("/relax")({
  component: Layout,
});

function Layout() {
  return (
    <DemoFrame slug="relax">
      <TelegramProvider>
        <Outlet />
      </TelegramProvider>
    </DemoFrame>
  );
}
