import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { readStartParam, SHOWCASE_HEADER, START_ROUTES } from "@/lib/telegram/sdk";

export function TelegramBridge() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const redirected = useRef(false);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    tg?.ready();
    tg?.expand();
    if (redirected.current) return;
    redirected.current = true;
    const target = START_ROUTES[readStartParam()];
    const here = window.location.pathname;
    if (target && (here === "/" || here === "")) {
      void navigate({ to: target });
    }
  }, [navigate]);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    const onShowcase =
      pathname === "/" ||
      pathname.startsWith("/demo") ||
      pathname.startsWith("/lead") ||
      pathname.startsWith("/solutions");
    if (!tg || !onShowcase) return;
    try {
      tg.setHeaderColor?.(SHOWCASE_HEADER);
      tg.setBackgroundColor?.(SHOWCASE_HEADER);
    } catch {
      // Older Telegram clients ignore theme helpers.
    }
    tg.BackButton?.hide();
  }, [pathname]);

  return null;
}
