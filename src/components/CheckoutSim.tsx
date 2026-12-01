"use client";

import { useMemo, useState } from "react";
import type { CheckoutFees } from "@/content/types";
import { feeLines, shownAt } from "@/lib/checkout";
import styles from "./CheckoutSim.module.scss";

/*
 * A working cart for the drip-pricing field note (2026-12-01). Ali: "make it
 * look interactive" and "I don't see a success metrics graph". The reader
 * builds a basket, turns the rain on, and flips between today's flow and the
 * redesign; the chart under it plots the north-star metric for that exact
 * basket: what each step shows against what you pay. Every number is the
 * illustrative schedule from the note, computed by lib/checkout.ts.
 *
 * No canvas, no animation loop: state changes re-render HTML, and the bars
 * move on a transform transition (compositor only). Server HTML shows the
 * starting basket, so the figure reads without JS.
 */
type Item = { id: string; name: string; price: number; start?: number };

export default function CheckoutSim({ items, fees }: { items: Item[]; fees: CheckoutFees }) {
  const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(items.map((i) => [i.id, i.start ?? 0])));
  const [rain, setRain] = useState(true);
  const [mode, setMode] = useState<"today" | "redesign">("today");
  const [billOpen, setBillOpen] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.price * (qty[i.id] ?? 0), 0);
  const lines = useMemo(() => feeLines(subtotal, rain, fees), [subtotal, rain, fees]);
  const feeTotal = lines.reduce((s, l) => s + l.amount, 0);
  const total = subtotal + feeTotal;
  const shown = shownAt(subtotal, feeTotal);
  const max = Math.max(total, 1);
  const smallLeft = subtotal > 0 && subtotal < fees.smallCartUnder ? fees.smallCartUnder - subtotal : 0;

  const bump = (id: string, d: number) => {
    setQty((q) => ({ ...q, [id]: Math.max(0, Math.min(9, (q[id] ?? 0) + d)) }));
    setBillOpen(false);
  };

  return (
    <div className={styles.sim} data-mode={mode}>
      <div className={styles.controls}>
        <div className={styles.switch} role="group" aria-label="Which checkout">
          {(["today", "redesign"] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} className={styles.switchKey} onClick={() => { setMode(m); setBillOpen(false); }}>
              {m === "today" ? "Today" : "Redesign"}
            </button>
          ))}
        </div>

        <ul className={styles.shelf} aria-label="Shelf">
          {items.map((i) => (
            <li key={i.id} className={styles.shelfItem}>
              <span className={styles.shelfName}>{i.name}</span>
              <span className={styles.shelfPrice}>₹{i.price}</span>
              <span className={styles.stepper}>
                <button type="button" onClick={() => bump(i.id, -1)} disabled={!qty[i.id]}>
                  <span aria-hidden="true">−</span>
                  <span className="visually-hidden">Remove one {i.name}</span>
                </button>
                <output aria-live="polite" aria-label={`${i.name} in cart`}>{qty[i.id] ?? 0}</output>
                <button type="button" onClick={() => bump(i.id, 1)}>
                  <span aria-hidden="true">+</span>
                  <span className="visually-hidden">Add one {i.name}</span>
                </button>
              </span>
            </li>
          ))}
        </ul>

        <label className={styles.toggle}>
          <input type="checkbox" checked={rain} onChange={(e) => { setRain(e.target.checked); setBillOpen(false); }} />
          <span className={styles.toggleBox} aria-hidden="true" />
          It is raining
        </label>
      </div>

      <div className={styles.phone} aria-live="polite">
        {mode === "today" ? (
          <>
            <p className={styles.screenName}>{billOpen ? "Bill summary" : "Cart"}</p>
            {!billOpen ? (
              <>
                <CartItems items={items} qty={qty} />
                <Row label="Item total" value={`₹${subtotal}`} kind="total" />
                <button type="button" className={styles.cta} disabled={!subtotal} onClick={() => setBillOpen(true)}>
                  <span>Proceed to pay</span>
                  <span>₹{subtotal}</span>
                </button>
              </>
            ) : (
              <>
                <Row label="Item total" value={`₹${subtotal}`} />
                {lines.map((l) => (
                  <Row key={l.key} label={`${l.label} fee`} value={`+₹${l.amount}`} tone="fee" reveal />
                ))}
                <Row label="To pay" value={`₹${total}`} kind="total" />
                <p className={styles.surprise}>
                  ₹{feeTotal} you had not seen until now.
                </p>
                <button type="button" className={styles.back} onClick={() => setBillOpen(false)}>
                  ← Back to cart
                </button>
              </>
            )}
          </>
        ) : (
          <>
            {rain ? <Row label="Rain fee on now" value={`₹${fees.rain}`} tone="fee" kind="banner" note="Lifts when the rain eases" /> : null}
            <p className={styles.screenName}>Cart</p>
            <CartItems items={items} qty={qty} />
            {smallLeft ? (
              <div className={styles.meter}>
                <span>Add ₹{smallLeft} more and the small cart fee goes</span>
                <span className={styles.meterTrack} aria-hidden="true">
                  <span style={{ transform: `scaleX(${subtotal / fees.smallCartUnder})` }} />
                </span>
              </div>
            ) : null}
            {lines.map((l) => (
              <Row key={l.key} label={l.label} value={`₹${l.amount}`} tone="fee" note={l.drop ? `${l.reason} · ${l.drop}` : l.reason} />
            ))}
            <Row label="To your door" value={`₹${total}`} kind="total" />
            <button type="button" className={styles.cta} data-good disabled={!subtotal}>
              <span>Pay</span>
              <span>₹{total}</span>
            </button>
          </>
        )}
      </div>

      <figure className={styles.chart}>
        <figcaption className={styles.chartHead}>
          <span>Price gap, step by step</span>
          <span className={styles.chartLegend}>
            <span><i data-k="today" /> Today shows</span>
            <span><i data-k="redesign" /> Redesign shows</span>
            <span><i data-k="pay" /> You pay ₹{total}</span>
          </span>
        </figcaption>
        <ol className={styles.bars}>
          {shown.map((s) => (
            <li key={s.step} className={styles.barStep}>
              <span className={styles.barPair}>
                <span className={styles.payLine} style={{ ["--p" as string]: String(total / max) }} aria-hidden="true" />
                <Bar value={s.today} max={max} k="today" gap={total - s.today} />
                <Bar value={s.redesign} max={max} k="redesign" gap={total - s.redesign} />
              </span>
              <span className={styles.barLabel}>{s.step}</span>
            </li>
          ))}
        </ol>
        <p className={styles.chartNote}>
          {subtotal === 0
            ? "Add something to the cart."
            : `Today the gap is ₹${feeTotal} until the bill; in the redesign it is ₹0 from the first screen. ₹0 at every step is the target.`}
        </p>
      </figure>
    </div>
  );
}

function CartItems({ items, qty }: { items: Item[]; qty: Record<string, number> }) {
  const inCart = items.filter((i) => qty[i.id]);
  if (!inCart.length) return <p className={styles.empty}>Your cart is empty</p>;
  return (
    <>
      {inCart.map((i) => (
        <Row key={i.id} label={`${i.name}${qty[i.id] > 1 ? ` × ${qty[i.id]}` : ""}`} value={`₹${i.price * qty[i.id]}`} />
      ))}
    </>
  );
}

function Row({
  label,
  value,
  note,
  tone,
  kind,
  reveal,
}: {
  label: string;
  value: string;
  note?: string;
  tone?: "fee";
  kind?: "total" | "banner";
  reveal?: boolean;
}) {
  return (
    <div className={styles.row} data-tone={tone} data-kind={kind} data-reveal-fee={reveal ? "" : undefined}>
      <span className={styles.rowLabel}>
        {label}
        {note ? <span className={styles.rowNote}>{note}</span> : null}
      </span>
      <span className={styles.rowValue}>{value}</span>
    </div>
  );
}

function Bar({ value, max, k, gap }: { value: number; max: number; k: "today" | "redesign"; gap: number }) {
  return (
    <span className={styles.bar} data-k={k} style={{ ["--h" as string]: String(value / max) }}>
      <span className="visually-hidden">{k === "today" ? "Today shows" : "Redesign shows"} </span>
      <span className={styles.barFill} />
      <span className={styles.barValue}>
        ₹{value}
        {gap > 0 ? <span className={styles.barGap}>−₹{gap}</span> : null}
      </span>
    </span>
  );
}
