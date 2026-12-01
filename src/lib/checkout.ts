import type { CheckoutFees } from "@/content/types";

/*
 * The checkout simulator's arithmetic (field note: drip pricing, 2026-12-01).
 * Illustrative fees, a composite of the pattern, not any app's schedule.
 * Pure so the unit tests can pin it and the chart and the phone agree.
 */

export type FeeLine = { key: string; label: string; amount: number; reason: string; drop?: string };

export function feeLines(subtotal: number, rain: boolean, f: CheckoutFees): FeeLine[] {
  if (subtotal <= 0) return [];
  const lines: FeeLine[] = [];
  if (subtotal < f.freeDeliveryFrom) {
    lines.push({
      key: "delivery",
      label: "Delivery",
      amount: f.delivery,
      reason: "A rider for this order",
      drop: `Free from ₹${f.freeDeliveryFrom}: add ₹${f.freeDeliveryFrom - subtotal}`,
    });
  }
  lines.push({ key: "handling", label: "Handling", amount: f.handling, reason: "Picking and packing at the store" });
  if (subtotal < f.smallCartUnder) {
    lines.push({
      key: "small",
      label: "Small cart",
      amount: f.smallCart,
      reason: `Orders under ₹${f.smallCartUnder}`,
      drop: `Add ₹${f.smallCartUnder - subtotal} and it goes`,
    });
  }
  if (rain) {
    lines.push({ key: "rain", label: "Rain", amount: f.rain, reason: "On until the rain eases", drop: "Order after it lifts" });
  }
  return lines;
}

export type Shown = { step: string; today: number; redesign: number }[];

/**
 * The total the screen shows at each step, for the same cart. Today the
 * product card and cart show the item total and the bill shows the rest; the
 * redesign shows the to-your-door total from the product card on. The price
 * gap (the north-star metric) is what you pay minus what a step shows.
 */
export function shownAt(subtotal: number, fees: number): Shown {
  const total = subtotal + fees;
  return [
    { step: "Product", today: subtotal, redesign: total },
    { step: "Cart", today: subtotal, redesign: total },
    { step: "Bill", today: total, redesign: total },
    { step: "Pay", today: total, redesign: total },
  ];
}
