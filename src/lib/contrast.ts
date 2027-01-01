/** WCAG 2 contrast: hex in, ratio out. */
export function parseHex(s: string): [number, number, number] | null {
  let h = s.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(h)) h = [...h].map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}
export const toHex = (c: number[]) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

const luminance = (c: number[]) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function contrast(a: number[], b: number[]) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
/** The closest shade of `text`, mixed towards white or black, that reaches `target` on `ground`. */
export function nearest(text: number[], ground: number[], target = 4.5): string | null {
  if (contrast(text, ground) >= target) return toHex(text);
  for (let i = 1; i <= 100; i++)
    for (const end of [255, 0]) {
      const mixed = text.map((v) => Math.round(v + ((end - v) * i) / 100));
      if (contrast(mixed, ground) >= target) return toHex(mixed);
    }
  return null;
}
