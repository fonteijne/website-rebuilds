"use client";

/**
 * "Add to my demo" toggle for one use case (SPEC §3.14 / §4.6, P2: cut first).
 *
 * - A real <button aria-pressed> whose visible label is ui.picks.add / ui.picks.added; the use
 *   case's own heading is its description (aria-describedby), so five equal labels stay distinct.
 * - Wired to lib/demo-picks (sessionStorage, this tab): DemoCtaLink then sends a bare /demo link to
 *   /demo?interest=…, the masthead CTA shows the count and the home form pre-checks the pills.
 * - A polite live region (sr-only) says what changed: ui.picks.announceAdd / announceRemove.
 * - Server and hydration render: not pressed (usePicks' server snapshot is empty), so nothing
 *   differs from site 1 until the visitor presses it.
 * - Pressed state swaps colours without a transition (no colour animation anywhere, SPEC §2.2).
 */
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { ui } from "@/lib/content";
import { USE_CASE_PICK, togglePick, usePicks } from "@/lib/demo-picks";

type Props = {
  /** Use-case item id (lib/content useCases.items[].id), mapped to a demo interest. */
  id: string;
  /** Short name for the announcement (the kicker). */
  name: string;
  /** id of the element that names the use case (its h3). */
  describedBy?: string;
  className?: string;
};

export default function PickToggle({ id, name, describedBy, className = "" }: Props) {
  const picks = usePicks();
  const [message, setMessage] = useState("");
  const value = USE_CASE_PICK[id];
  if (!value) return null;
  const on = picks.includes(value);

  const onClick = () => {
    const now = togglePick(value);
    setMessage(now ? ui.picks.announceAdd(name) : ui.picks.announceRemove(name));
  };

  return (
    <div className={className}>
      <button
        type="button"
        aria-pressed={on}
        aria-describedby={describedBy}
        onClick={onClick}
        className={`inline-flex min-h-11 items-center gap-2 rounded-pill border px-4 text-[0.9375rem] font-semibold leading-none ${
          on
            ? "border-night bg-night text-sand"
            : "border-(--ui-border) bg-transparent text-(--fg) hover:border-(--fg)"
        }`}
      >
        <Icon name={on ? "check" : "plus"} className="size-4 shrink-0" strokeWidth={1.8} />
        {on ? ui.picks.added : ui.picks.add}
      </button>
      <span aria-live="polite" className="sr-only">
        {message}
      </span>
    </div>
  );
}
