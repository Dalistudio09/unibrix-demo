import { createFileRoute } from "@tanstack/react-router";
import { notifyLead } from "@/lib/telegram/notify";

export const Route = createFileRoute("/api/lead")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { demo?: unknown; text?: unknown };
        try {
          body = (await request.json()) as { demo?: unknown; text?: unknown };
        } catch {
          return Response.json({ ok: false, error: "Нужен JSON" }, { status: 400 });
        }
        const demo = typeof body.demo === "string" ? body.demo.trim() : "";
        const text = typeof body.text === "string" ? body.text.trim() : "";
        if (!demo || !text) {
          return Response.json({ ok: false, error: "Нужны demo и text" }, { status: 400 });
        }
        const result = await notifyLead({ demo, text });
        return Response.json(result, { status: result.ok ? 200 : 502 });
      },
    },
  },
});
