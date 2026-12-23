import type { ErrorComponentProps } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { contacts } from "@/content/site";

export function AppErrorComponent({ error }: ErrorComponentProps) {
  return (
    <main className="showcase showcase-bg flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center text-fg">
      <span className="text-danger" aria-hidden="true">
        <TriangleAlert className="size-10" strokeWidth={2} />
      </span>
      <h1 className="font-display text-lg font-semibold">Что-то пошло не так</h1>
      <p className="max-w-md text-sm break-words text-muted">
        {error instanceof Error ? error.message : "Произошла ошибка. Обновите страницу."}
      </p>
      <a className="text-sm text-brand underline" href={contacts.telegram.href}>
        Напишите в Telegram {contacts.telegram.text}
      </a>
    </main>
  );
}
