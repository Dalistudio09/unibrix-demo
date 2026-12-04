import { createFileRoute } from "@tanstack/react-router";
import { handleBotUpdate } from "@/lib/telegram/webhook";

export const Route = createFileRoute("/api/telegram/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const update = (await request.json()) as {
            message?: { chat?: { id?: number }; text?: string };
          };
          await handleBotUpdate(update);
        } catch (error) {
          console.error("[unibrix] webhook", error);
        }
        return new Response("ok");
      },
    },
  },
});
