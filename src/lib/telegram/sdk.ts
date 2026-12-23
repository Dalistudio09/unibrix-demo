export const SHOWCASE_HEADER = "#0a0a0a";

export const START_ROUTES: Record<string, string> = {
  lumi: "/lumi",
  "lumi-beauty": "/lumi",
  forge: "/forge",
  "forge-style": "/forge",
  saffron: "/saffron",
  dent: "/dent",
  bloom: "/bloom",
  "bloom-flowers": "/bloom",
  aroma: "/aroma",
  relax: "/relax",
  "relax-massage": "/relax",
  riel: "/riel",
  riel_admin: "/riel/admin",
};

export function readStartParam(): string {
  if (typeof window === "undefined") return "";
  const fromTelegram = window.Telegram?.WebApp?.initDataUnsafe?.start_param;
  if (typeof fromTelegram === "string" && fromTelegram.trim()) return fromTelegram.trim();
  const url = new URL(window.location.href);
  return (
    url.searchParams.get("startapp") ||
    url.searchParams.get("tgWebAppStartParam") ||
    ""
  ).trim();
}

export function applySafeAreaVars() {
  if (typeof document === "undefined") return;
  const tg = window.Telegram?.WebApp;
  const top = Number(tg?.contentSafeAreaInset?.top ?? tg?.safeAreaInset?.top ?? 0);
  const bottom = Number(tg?.contentSafeAreaInset?.bottom ?? tg?.safeAreaInset?.bottom ?? 0);
  document.documentElement.style.setProperty("--tg-safe-top", `${Number.isFinite(top) ? top : 0}px`);
  document.documentElement.style.setProperty(
    "--tg-safe-bottom",
    `${Number.isFinite(bottom) ? bottom : 0}px`,
  );
}

export function openUnibrixChat(event?: { preventDefault?: () => void }) {
  const url = "https://t.me/unibrix";
  const tg = typeof window === "undefined" ? undefined : window.Telegram?.WebApp;
  if (tg?.openTelegramLink) {
    event?.preventDefault?.();
    tg.openTelegramLink(url);
    return;
  }
}
