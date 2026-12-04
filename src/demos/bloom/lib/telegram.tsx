import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "@tanstack/react-router";
import { isAdminId } from "@/demos/bloom/lib/admin-config";

type TelegramUser = {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
};

type TelegramWebApp = {
  ready: () => void;
  expand: () => void;
  close: () => void;
  initData?: string;
  initDataUnsafe?: { user?: TelegramUser };
  viewportStableHeight?: number;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (fn: () => void) => void;
    offClick: (fn: () => void) => void;
  };
  HapticFeedback?: {
    impactOccurred: (style: "light" | "medium" | "heavy") => void;
    notificationOccurred: (type: "success" | "error" | "warning") => void;
  };
};



type Session = {
  userId: string;
  firstName: string;
  isAdmin: boolean;
  isTelegram: boolean;
  ready: boolean;
  haptic: (style?: "light" | "medium" | "heavy") => void;
  notify: (type: "success" | "error" | "warning") => void;
};

const SessionContext = createContext<Session | null>(null);

const GUEST_KEY = "bloom-guest-id";

function guestId(): string {
  if (typeof window === "undefined") return "guest";
  let id = localStorage.getItem(GUEST_KEY);
  if (!id) {
    id = `guest-${crypto.randomUUID()}`;
    localStorage.setItem(GUEST_KEY, id);
  }
  return id;
}

function userFromInitData(initData: string | undefined): TelegramUser | undefined {
  if (!initData) return undefined;
  try {
    const raw = new URLSearchParams(initData).get("user");
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as TelegramUser;
    if (!parsed?.id) return undefined;
    return parsed;
  } catch {
    return undefined;
  }
}

function readTelegram(): { user?: TelegramUser; tg?: TelegramWebApp } {
  if (typeof window === "undefined") return {};
  const tg = window.Telegram?.WebApp;
  if (!tg) return {};
  const user = userFromInitData(tg.initData) ?? tg.initDataUnsafe?.user;
  if (!user?.id) return { tg };
  return { tg, user };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const { tg } = readTelegram();
    if (tg) {
      tg.ready();
      tg.expand();
      tg.setHeaderColor?.("#f6f1ea");
      tg.setBackgroundColor?.("#f6f1ea");
      if (tg.viewportStableHeight) {
        document.documentElement.style.setProperty(
          "--tg-viewport-stable-height",
          `${tg.viewportStableHeight}px`,
        );
      }
    }
    setReady(true);
  }, []);

  const value = useMemo<Session>(() => {
    const { tg, user } = readTelegram();
    const isTelegram = Boolean(user?.id);
    const userId = isTelegram ? String(user!.id) : ready ? guestId() : "guest";
    return {
      userId,
      firstName: user?.first_name ?? "",
      isAdmin: isTelegram && isAdminId(userId),
      isTelegram,
      ready,
      haptic: (style = "light") => {
        try {
          tg?.HapticFeedback?.impactOccurred(style);
        } catch {
          /* ignore */
        }
      },
      notify: (type) => {
        try {
          tg?.HapticFeedback?.notificationOccurred(type);
        } catch {
          /* ignore */
        }
      },
    };
  }, [ready]);

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): Session {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}

export function useTelegramBackButton(pathname: string) {
  const navigate = useNavigate();
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    const back = tg?.BackButton;
    if (!back) return;
    const atHome = pathname === "/bloom" || pathname === "/bloom/";
    if (atHome) {
      const toShowcase = () => {
        void navigate({ to: "/" });
      };
      back.show();
      back.onClick(toShowcase);
      return () => {
        back.offClick(toShowcase);
        back.hide();
      };
    }
    const handler = () => window.history.back();
    back.show();
    back.onClick(handler);
    return () => {
      back.offClick(handler);
      back.hide();
    };
  }, [pathname, navigate]);
}
