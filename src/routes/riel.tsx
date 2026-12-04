import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { DemoFrame } from "@/components/demo-frame";
import { TelegramProvider } from "@/demos/riel/components/telegram-provider";
import "@/demos/riel/theme.css";

export const Route = createFileRoute("/riel")({
  component: Layout,
});

function Layout() {
  return (
    <DemoFrame slug="riel" telegramBack>
      <TelegramProvider>
        <Outlet />
        <Toaster position="top-center" />
      </TelegramProvider>
    </DemoFrame>
  );
}
