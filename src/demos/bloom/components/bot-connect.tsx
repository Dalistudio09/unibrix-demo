import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { connectTelegramBot, telegramBotStatus } from "@/demos/bloom/lib/server/telegram-bot";
import { useSession } from "@/demos/bloom/lib/telegram";
import { Button } from "@/demos/bloom/components/ui/button";
import { Input } from "@/demos/bloom/components/ui/input";

export function BotConnect() {
  const { isTelegram } = useSession();
  const status = useQuery({
    queryKey: ["telegram-bot-status"],
    queryFn: () => telegramBotStatus(),
    enabled: !isTelegram,
    refetchInterval: (q) => {
      const data = q.state.data;
      if (data?.connected && data.hasWebApp) return false;
      if (data?.connected) return 2000;
      return false;
    },
  });
  const [token, setToken] = useState("");
  const connect = useMutation({
    mutationFn: () => connectTelegramBot({ data: { token } }),
    onSuccess: () => {
      setToken("");
      void status.refetch();
    },
  });

  if (isTelegram) return null;
  if (status.isLoading) return null;
  if (!status.data?.showSetup) return null;

  const username = status.data?.username;
  const connected = Boolean(status.data?.connected && username);

  return (
    <section className="rounded-3xl bg-surface p-4 shadow-(--shadow-border)">
      <p className="font-display text-lg font-medium">Telegram</p>
      {connected ? (
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Бот @{username} отвечает на /start. В чате с ним — приветствие и кнопка
          «Открыть магазин».
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Вставьте токен бота — в Telegram останется только приветствие и кнопка
            «Открыть магазин».
          </p>
          <form
            className="mt-3 flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              connect.mutate();
            }}
          >
            <Input
              type="password"
              autoComplete="off"
              placeholder="123456789:AAH…"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              aria-label="Токен Telegram-бота"
            />
            <Button type="submit" disabled={!token.trim() || connect.isPending}>
              {connect.isPending ? "Подключаю…" : "Подключить бота"}
            </Button>
            {connect.isError ? (
              <p className="text-sm text-rose">
                {connect.error instanceof Error
                  ? connect.error.message
                  : "Не удалось подключить бота"}
              </p>
            ) : null}
          </form>
        </>
      )}
    </section>
  );
}
