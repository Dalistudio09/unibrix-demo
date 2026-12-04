import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  bootTelegram,
  resolveClientIdentity,
  setPreviewRole as persistPreviewRole,
  type IdentityPayload,
  type PreviewRole,
} from "@/demos/relax/lib/telegram";
import { rememberWebAppUrl } from "@/demos/relax/lib/studio";

const EMPTY = {
  telegramUserId: "guest",
  initData: "",
  firstName: "",
  isTelegram: false,
  isAdmin: false,
  previewRole: null as PreviewRole | null,
};

type TelegramState = {
  ready: boolean;
  isTelegram: boolean;
  isAdmin: boolean;
  userId: string;
  firstName: string;
  initData: string;
  previewRole: PreviewRole | null;
  identity: IdentityPayload;
  setPreviewRole: (role: PreviewRole) => void;
};

const TelegramContext = createContext<TelegramState | null>(null);

export function TelegramProvider({ children }: { children: ReactNode }) {
  const [tick, setTick] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    bootTelegram();
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const resolvedNow = resolveClientIdentity();
    if (!resolvedNow.isTelegram) return;
    if (typeof window === "undefined") return;
    if (window.location.protocol !== "https:") return;
    rememberWebAppUrl({ data: { origin: window.location.origin } }).catch(() => {});
  }, [ready]);

  const resolved = useMemo(
    () => (ready ? resolveClientIdentity() : EMPTY),
    [tick, ready],
  );

  const setPreviewRole = useCallback((role: PreviewRole) => {
    persistPreviewRole(role);
    setTick((n) => n + 1);
  }, []);

  const value = useMemo<TelegramState>(
    () => ({
      ready,
      isTelegram: resolved.isTelegram,
      isAdmin: resolved.isAdmin,
      userId: resolved.telegramUserId,
      firstName: resolved.firstName,
      initData: resolved.initData,
      previewRole: resolved.previewRole,
      identity: {
        telegramUserId: resolved.telegramUserId,
        initData: resolved.initData,
      },
      setPreviewRole,
    }),
    [ready, resolved, setPreviewRole],
  );

  return (
    <TelegramContext.Provider value={value}>{children}</TelegramContext.Provider>
  );
}

export function useTelegram() {
  const ctx = useContext(TelegramContext);
  if (!ctx) throw new Error("useTelegram must be used within TelegramProvider");
  return ctx;
}
