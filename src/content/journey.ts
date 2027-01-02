import { readFileSync } from "node:fs";
import path from "node:path";

export type Stop = { when: string; title: string; text: string; value?: string; label?: string; link?: { text: string; href: string } };

/** The stops of the home page's flight, read from JOURNEY.md when the site is built. */
export function readJourney(md = readFileSync(path.join(process.cwd(), "JOURNEY.md"), "utf8")): Stop[] {
  return md
    .replace(/\r/g, "")
    .split(/^## /m)
    .slice(1)
    .map((part) => {
      const [head, ...rest] = part.split("\n");
      const [when, title] = head.split("|").map((x) => x.trim());
      if (!when || !title) throw new Error(`JOURNEY.md: "## ${head}" needs a date, a | and a title`);
      const stop: Stop = { when, title, text: "" };
      for (const block of rest.join("\n").split(/\n\s*\n/).map((b) => b.replace(/\s+/g, " ").trim()).filter(Boolean)) {
        const number = block.match(/^\*\*(.+?)\*\*\s*(.+)$/), link = block.match(/^\[(.+?)\]\((.+?)\)$/);
        if (number) [, stop.value, stop.label] = number;
        else if (link) stop.link = { text: link[1], href: link[2] };
        else stop.text += (stop.text && " ") + block;
      }
      return stop;
    });
}
