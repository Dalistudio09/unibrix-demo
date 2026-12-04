import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const CONFIG_PATH = join(process.cwd(), ".data/telegram.json");

type TelegramFile = {
  token?: string;
  webappUrl?: string;
  botUsername?: string;
  webhookSecret?: string;
};

function readFileConfig(): TelegramFile {
  try {
    return JSON.parse(readFileSync(CONFIG_PATH, "utf8")) as TelegramFile;
  } catch {
    return {};
  }
}

function writeFileConfig(patch: TelegramFile) {
  mkdirSync(join(process.cwd(), ".data"), { recursive: true });
  const current = readFileConfig();
  writeFileSync(
    CONFIG_PATH,
    JSON.stringify(
      {
        token: patch.token ?? current.token ?? "",
        webappUrl: patch.webappUrl ?? current.webappUrl ?? "",
        botUsername: patch.botUsername ?? current.botUsername ?? "",
        webhookSecret: patch.webhookSecret ?? current.webhookSecret ?? "",
      },
      null,
      2,
    ),
  );
}

function tokenFromEnvOrFile() {
  return String(process.env.TELEGRAM_BOT_TOKEN || readFileConfig().token || "").trim();
}

async function getMe(token: string) {
  const res = await fetch(`https://api.telegram.org/bot${token}/getMe`);
  return res.json() as Promise<{
    ok: boolean;
    description?: string;
    result?: { username?: string; first_name?: string };
  }>;
}

export const telegramBotStatus = createServerFn({ method: "GET" }).handler(async () => {
  const file = readFileConfig();
  const token = tokenFromEnvOrFile();
  return {
    connected: Boolean(token && file.botUsername),
    username: file.botUsername || "",
    hasWebApp: Boolean(file.webappUrl),
    showSetup: !process.env.VERCEL,
  };
});

export const connectTelegramBot = createServerFn({ method: "POST" })
  .validator(
    z.object({
      token: z
        .string()
        .trim()
        .regex(/^\d{6,}:[A-Za-z0-9_-]{20,}$/, "Не похоже на токен бота"),
    }),
  )
  .handler(async () => {
    throw new Error("Токен бота задаётся переменной TELEGRAM_BOT_TOKEN");
  });
