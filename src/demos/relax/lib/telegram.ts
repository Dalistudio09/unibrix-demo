import { getAdminChatId, isAdminTelegramId } from "@/lib/telegram/env";

export type PreviewRole = "client" | "admin";

export type TelegramUser = {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
};

export type TelegramWebApp = {
  initData: string;
  initDataUnsafe?: { user?: TelegramUser };
  ready: () => void;
  expand: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  disableVerticalSwipes?: () => void;
  HapticFeedback?: {
    impactOccurred: (style: "light" | "medium" | "heavy") => void;
    notificationOccurred: (type: "error" | "success" | "warning") => void;
  };
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (fn: () => void) => void;
    offClick: (fn: () => void) => void;
  };
};



const GUEST_KEY = "relax-guest-id";
const ROLE_KEY = "relax-preview-role";

export function getWebApp(): TelegramWebApp | undefined {
  if (typeof window === "undefined") return undefined;
  return window.Telegram?.WebApp;
}

export function isInsideTelegram(): boolean {
  const tg = getWebApp();
  return Boolean(tg?.initData);
}

export function bootTelegram() {
  const tg = getWebApp();
  if (!tg) return;
  try {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#efe4d2");
    tg.setBackgroundColor?.("#efe4d2");
    tg.disableVerticalSwipes?.();
  } catch {
    // Preview or incomplete SDK — ignore.
  }
}

export function haptic(kind: "light" | "success" | "warning" | "error" = "light") {
  const h = getWebApp()?.HapticFeedback;
  if (!h) return;
  try {
    if (kind === "light") h.impactOccurred("light");
    else h.notificationOccurred(kind);
  } catch {
    // no-op
  }
}

export function getGuestId(): string {
  if (typeof window === "undefined") return "guest";
  let id = localStorage.getItem(GUEST_KEY);
  if (!id) {
    id = `guest-${crypto.randomUUID()}`;
    localStorage.setItem(GUEST_KEY, id);
  }
  return id;
}

export function getPreviewRole(): PreviewRole {
  if (typeof window === "undefined") return "client";
  return localStorage.getItem(ROLE_KEY) === "admin" ? "admin" : "client";
}

export function setPreviewRole(role: PreviewRole) {
  localStorage.setItem(ROLE_KEY, role);
}

export function resolveClientIdentity(): {
  telegramUserId: string;
  initData: string;
  firstName: string;
  isTelegram: boolean;
  isAdmin: boolean;
  previewRole: PreviewRole | null;
} {
  const tg = getWebApp();
  const telegramUser = tg?.initDataUnsafe?.user;
  const isTelegram = Boolean(tg?.initData && telegramUser?.id);

  if (isTelegram && telegramUser) {
    const telegramUserId = String(telegramUser.id);
    return {
      telegramUserId,
      initData: tg?.initData ?? "",
      firstName: telegramUser.first_name ?? "",
      isTelegram: true,
      isAdmin: isAdminTelegramId(telegramUserId),
      previewRole: null,
    };
  }

  const previewRole = getPreviewRole();
  const telegramUserId =
    previewRole === "admin" ? getAdminChatId() : getGuestId();
  return {
    telegramUserId,
    initData: "",
    firstName: previewRole === "admin" ? "Админ" : "",
    isTelegram: false,
    isAdmin: previewRole === "admin",
    previewRole,
  };
}

export type IdentityPayload = {
  telegramUserId: string;
  initData: string;
};
