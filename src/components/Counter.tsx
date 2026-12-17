/**
 * A number, shown as it is (2026-12-16). It used to count up from zero when
 * it scrolled into view; a visitor reading mid-count saw the wrong figure.
 */
export default function Counter({
  value,
  prefix = "",
  suffix = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <span>
      {prefix}
      {value.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}
