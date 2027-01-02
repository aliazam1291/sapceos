import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { answers, ask, label, starters } from "@/content/juno-brain";

/** Juno answers what people really type, and says so when she does not know. */
describe("Juno", () => {
  it.each([
    ["hi", "hello"], ["Who are you?", "you"], ["who is Ali", "ali"], ["Tell me about Ali", "ali"], ["what's your best project?", "best"],
    ["Why should I hire Ali?", "best"], ["can I see the résumé", "resume"], ["download CV", "resume"], ["book a meeting", "call"],
    ["what's his notice period?", "notice"], ["expected salary", "notice"], ["how do I contact him", "email"], ["what is DumbMoney", "dumbmoney"],
    ["can he code in React?", "tech"], ["where did he study", "education"], ["is he open to relocate", "where"], ["do you do logos", "studio"],
    ["free tools", "tools"], ["tell me a joke", "joke"], ["let's play a game", "play"], ["how was this website made", "site"], ["thank you!", "thanks"],
    ["is he looking for a job", "looking"], ["watchsense", "watchsense"], ["what does freelance work cost", "price"],
  ])("%s", (q, id) => expect(ask(q)?.id).toBe(id));

  it.each(["what is the capital of France", "zxcv", "???"])("does not guess at: %s", (q) => expect(ask(q)).toBeNull());

  it("offers only questions she can answer, and pages that exist", () => {
    const ids = new Set(answers.map((a) => a.id));
    for (const id of [...starters, ...answers.flatMap((a) => a.then ?? [])]) {
      expect(ids.has(id), id).toBe(true);
      expect(label[id], id).toBeTruthy();
    }
    for (const a of answers) {
      const to = a.go?.href ?? "";
      if (to.endsWith(".pdf")) expect(existsSync(`public${to}`)).toBe(true);
      else if (/^\/[\w-]+$/.test(to)) expect(existsSync(`src/app${to}`), to).toBe(true);
    }
  });
});
