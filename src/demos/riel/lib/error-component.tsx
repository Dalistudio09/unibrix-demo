import type { ErrorComponentProps } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";

export function AppErrorComponent({ error }: ErrorComponentProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-graphite px-6 text-center text-sand">
      <span className="text-danger" aria-hidden="true">
        <TriangleAlert className="size-10" strokeWidth={1.5} />
      </span>
      <h1 className="font-display text-lg font-medium">Не открылось</h1>
      <p className="max-w-md text-sm break-words text-muted">
        {(error instanceof Error ? error.message : "") || "Попробуйте обновить экран."}
      </p>
    </main>
  );
}
