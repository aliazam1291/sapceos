/**
 * Body copy markup, shared by the renderer (ui.tsx `Body`) and anything that
 * counts or summarises body copy. Paragraphs are plain strings; "## " and
 * "### " start subheads, and `[label](https://…)` or `[label](/path)` is a
 * link — only those two URL shapes match, anything else stays literal.
 * A path may not start "//": that is a protocol-relative link to another
 * host, not a path on this one.
 */
export const BODY_LINK = /\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/(?!\/)[^)\s]*)\)/g;

/** A body line that places a drawn figure: `@figure <id>` (field notes). */
export const BODY_FIGURE = /^@figure ([a-z0-9-]+)$/;

/**
 * A small table: one part whose lines all start "| ", the first being the
 * header row (2026-12-22). "| Job | Tool |\n| Look right | Figma Make |".
 */
export function bodyTable(part: string): string[][] | null {
  if (!part.startsWith("| ")) return null;
  return part.split("\n").map((row) =>
    row
      .replace(/^\|\s*|\s*\|$/g, "")
      .split("|")
      .map((cell) => cell.trim()),
  );
}

/** Text to take away, with a copy button: "@template <title>\n<text>". */
export function bodyTemplate(part: string): { title: string; text: string } | null {
  const m = part.match(/^@template ([^\n]+)\n([\s\S]+)$/);
  return m ? { title: m[1], text: m[2] } : null;
}

/** Body copy as plain words: link markup reduced to its label, subhead markers, table bars and figure lines dropped. */
export function plainBody(parts: string[]) {
  return parts
    .filter((p) => !BODY_FIGURE.test(p))
    .map((p) => bodyTemplate(p)?.text ?? bodyTable(p)?.flat().join(" ") ?? p)
    .map((p) => p.replace(BODY_LINK, "$1").replace(/^#{2,3} /, ""))
    .join(" ");
}
