export const SHOWCASE_HEADER = "#f4f7fa";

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

export function openUnibrixChat(event?: { preventDefault?: () => void }) {
  const url = "https://t.me/unibrix";
  const tg = typeof window === "undefined" ? undefined : window.Telegram?.WebApp;
  if (tg?.openTelegramLink) {
    event?.preventDefault?.();
    tg.openTelegramLink(url);
    return;
  }
}
