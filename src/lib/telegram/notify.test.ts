import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getAdminChatId, getBotToken } from "./env.ts";

describe("lead delivery config", () => {
  it("treats missing Telegram credentials as undeliverable", () => {
    const previousToken = process.env.TELEGRAM_BOT_TOKEN;
    const previousChat = process.env.TELEGRAM_ADMIN_CHAT_ID;
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_ADMIN_CHAT_ID;
    try {
      assert.equal(getBotToken(), "");
      assert.equal(getAdminChatId(), "");
    } finally {
      if (previousToken === undefined) delete process.env.TELEGRAM_BOT_TOKEN;
      else process.env.TELEGRAM_BOT_TOKEN = previousToken;
      if (previousChat === undefined) delete process.env.TELEGRAM_ADMIN_CHAT_ID;
      else process.env.TELEGRAM_ADMIN_CHAT_ID = previousChat;
    }
  });
});
