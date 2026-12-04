import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DemoFrame } from "@/components/demo-frame";
import { TelegramProvider } from "@/demos/dent/components/telegram-provider";
import "@/demos/dent/theme.css";

export const Route = createFileRoute("/dent")({
  component: Layout,
});

function Layout() {
  return (
    <DemoFrame slug="dent">
      <TelegramProvider>
        <Outlet />
      </TelegramProvider>
    </DemoFrame>
  );
}
