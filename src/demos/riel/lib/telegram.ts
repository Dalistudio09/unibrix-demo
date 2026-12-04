import { getAdminChatId, isAdminTelegramId } from "@/lib/telegram/env";

export type TelegramUser = {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
};

type TelegramWebApp = {
  ready: () => void;
  expand: () => void;
  initData: string;
  initDataUnsafe: {
    user?: TelegramUser;
    start_param?: string;
  };
  setHeaderColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  disableVerticalSwipes?: () => void;
  HapticFeedback?: {
    impactOccurred: (style: "light" | "medium" | "heavy" | "rigid" | "soft") => void;
    selectionChanged: () => void;
  };
  viewportHeight: number;
  onEvent: (event: string, cb: () => void) => void;
  offEvent: (event: string, cb: () => void) => void;
};



export function getWebApp(): TelegramWebApp | null {
  if (typeof window === "undefined") return null;
  return window.Telegram?.WebApp ?? null;
}

export function bootTelegram(): {
  initData: string;
  user: TelegramUser | null;
  startParam: string;
} {
  const wa = getWebApp();
  if (!wa) return { initData: "", user: null, startParam: "" };
  wa.ready();
  wa.expand();
  wa.setHeaderColor("#161513");
  wa.setBackgroundColor("#161513");
  wa.disableVerticalSwipes?.();
  return {
    initData: wa.initData ?? "",
    user: wa.initDataUnsafe.user ?? null,
    startParam: wa.initDataUnsafe.start_param ?? "",
  };
}

export function hapticSelect(): void {
  getWebApp()?.HapticFeedback?.selectionChanged();
}

export function hapticTap(): void {
  getWebApp()?.HapticFeedback?.impactOccurred("light");
}

export function clientLooksLikeAdmin(user: TelegramUser | null): boolean {
  return isAdminTelegramId(user?.id);
}
