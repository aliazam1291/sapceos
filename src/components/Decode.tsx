import type { ComponentType, ElementType, ReactNode } from "react";

/**
 * Plain text (2026-12-16). This used to scramble each label through random
 * glyphs before it settled. Ali found the site hard to follow, and a
 * visitor reading mid-animation saw "Vahan >=#/1/" and a wrong number, so
 * the effect is gone. The component stays so every caller keeps working.
 */
export default function Decode({
  children,
  as: Tag = "span",
  className,
}: {
  children: string;
  as?: ElementType;
  className?: string;
  duration?: number;
  delay?: number;
}) {
  // ElementType covers every tag, including ones that take no children, so
  // rendering it directly fails the type check (and with it `next build`).
  const T = Tag as unknown as ComponentType<{ className?: string; children: ReactNode }>;
  return <T className={className}>{children}</T>;
}
