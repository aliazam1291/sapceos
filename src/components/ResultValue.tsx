/**
 * A measured result, shown as written (2026-12-16). It used to count up
 * from zero when it scrolled into view, and a visitor who read it mid-count
 * saw "74%" where the case study says "80%". The figure now shows as it is,
 * from the first paint.
 */
export default function ResultValue({ value }: { value: string; duration?: number }) {
  return <span>{value}</span>;
}
