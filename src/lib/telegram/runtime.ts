export function isTelegramMiniApp(): boolean {
  if (typeof window === "undefined") return true;
  const webApp = window.Telegram?.WebApp;
  if (!webApp) return false;
  const initData = typeof webApp.initData === "string" ? webApp.initData.trim() : "";
  const platform = typeof webApp.platform === "string" ? webApp.platform.trim() : "";
  return Boolean(initData || (platform && platform !== "unknown"));
}
