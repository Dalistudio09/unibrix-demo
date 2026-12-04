import { useNavigate } from "@tanstack/react-router";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getSession } from "@/demos/riel/lib/leads.functions";
import { bootTelegram, type TelegramUser } from "@/demos/riel/lib/telegram";
import type { Session } from "@/demos/riel/lib/types";

type TelegramContextValue = {
  ready: boolean;
  initData: string;
  user: TelegramUser | null;
  startParam: string;
  session: Session;
};

const TelegramContext = createContext<TelegramContextValue>({
  ready: false,
  initData: "",
  user: null,
  startParam: "",
  session: { isAdmin: false, preview: false, telegramUserId: "" },
});

export function TelegramProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [initData, setInitData] = useState("");
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [startParam, setStartParam] = useState("");
  const [session, setSession] = useState<Session>({
    isAdmin: false,
    preview: false,
    telegramUserId: "",
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const boot = bootTelegram();
    setInitData(boot.initData);
    setUser(boot.user);
    setStartParam(boot.startParam);

    const onFocusIn = (event: FocusEvent) => {
      const el = event.target;
      if (!(el instanceof HTMLElement)) return;
      if (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA") return;
      window.setTimeout(() => {
        el.scrollIntoView({ block: "center", behavior: "smooth" });
      }, 280);
    };
    document.addEventListener("focusin", onFocusIn);

    let cancelled = false;
    void getSession({ data: { initData: boot.initData } })
      .then((next) => {
        if (cancelled) return;
        setSession(next);
        if (boot.startParam === "riel_admin" && next.isAdmin) {
          void navigate({ to: "/riel/admin" });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSession({ isAdmin: false, preview: false, telegramUserId: "" });
        }
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [navigate]);

  const value = useMemo(
    () => ({ ready, initData, user, startParam, session }),
    [ready, initData, user, startParam, session],
  );

  return (
    <TelegramContext.Provider value={value}>{children}</TelegramContext.Provider>
  );
}

export function useTelegramSession() {
  return useContext(TelegramContext);
}
