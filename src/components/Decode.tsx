import type { ElementType } from "react";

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
  return <Tag className={className}>{children}</Tag>;
}
