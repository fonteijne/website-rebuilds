"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, motionAllowed, EASE, DUR } from "@/lib/gsap";
import { chapters, ui } from "@/lib/content";
import { brand } from "@/components/ui/BrandText";
import HomeLink from "@/components/ui/HomeLink";
import Icon from "@/components/ui/Icon";

const label = (c: (typeof chapters)[number]) => `${c.n} — ${c.label}`;

/** Writes `text` into `el`, keeping "iO" lower-case inside the uppercase label (as brand() does). */
function setBranded(el: HTMLElement, text: string) {
  el.replaceChildren(
    ...text.split(/(iO)/).map((part) => {
      if (part !== "iO") return document.createTextNode(part);
      const span = document.createElement("span");
      span.className = "normal-case";
      span.textContent = part;
      return span;
    }),
  );
}

/**
 * "Contents" disclosure + running head (SPEC §3.3). Only on "/" and only from 1024 px (CSS);
 * renders nothing on other routes. gsap-skills: gsap-react (useGSAP + scope, contextSafe).
 *
 * - Button: aria-expanded / aria-controls="chapter-list", accessible name ui.contents. It shows
 *   CONTENTS plus the running head (aria-hidden, not a live region) and a chevron.
 * - Running head: one IntersectionObserver (rootMargin -45% 0 -50% 0) on section[data-chapter].
 *   On change the old label goes yPercent 0 → -100 and the new one 100 → 0 (0.3 s expo.out);
 *   instant without motion. Above chapter 01 only "Contents" shows. No React state per change:
 *   the label text, aria-current and the tween are DOM writes.
 * - Panel <nav id="chapter-list" aria-label={ui.nav.chapters}>: an <ol> of the 11 chapters
 *   (HomeLink "/#id", plain fragment links on "/"); the active one has aria-current="location".
 *   Esc or an outside click closes it (focus back to the button unless the click focused something
 *   else); tabbing out closes it; a link click closes it and the native fragment navigation runs.
 *   Not modal: no focus trap. html[data-contents-open] while open (the cursor hides).
 */
export default function ChapterNav() {
  const pathname = usePathname();
  if (pathname !== "/") return null;
  return <ChapterNavInner />;
}

function ChapterNavInner() {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const slotA = useRef<HTMLSpanElement>(null);
  const slotB = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);

  const { contextSafe } = useGSAP({ scope: rootRef });

  // Running head + aria-current from one IntersectionObserver.
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("section[data-chapter]"));
    if (!sections.length) return;
    const visible = new Set<HTMLElement>();
    let current: string | null = null;
    let front = slotA.current;
    let back = slotB.current;
    // GSAP owns the slots' transforms (yPercent only; an inline CSS transform would be read as y px).
    contextSafe(() => gsap.set(back, { yPercent: 100 }))();

    const swap = contextSafe((text: string) => {
      if (!front || !back) return;
      const incoming = back;
      const outgoing = front;
      setBranded(incoming, text);
      front = incoming;
      back = outgoing;
      gsap.killTweensOf([incoming, outgoing]);
      gsap.set([incoming, outgoing], { y: 0 });
      if (!motionAllowed()) {
        gsap.set(incoming, { yPercent: 0 });
        gsap.set(outgoing, { yPercent: -100 });
        return;
      }
      gsap.fromTo(outgoing, { yPercent: 0 }, { yPercent: -100, duration: DUR.ui, ease: EASE.out });
      gsap.fromTo(incoming, { yPercent: 100 }, { yPercent: 0, duration: DUR.ui, ease: EASE.out });
    }) as (text: string) => void;

    const setActive = (id: string | null) => {
      if (id === current) return;
      current = id;
      panelRef.current?.querySelectorAll("a[data-chapter-link]").forEach((a) => {
        if (a.getAttribute("data-chapter-link") === id) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
      const chapter = chapters.find((c) => c.id === id);
      swap(chapter ? label(chapter) : "");
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) visible.add(el);
          else visible.delete(el);
        });
        const inBand = sections.filter((s) => visible.has(s));
        if (inBand.length) {
          setActive(inBand[inBand.length - 1].id);
          return;
        }
        // Nothing in the band: above chapter 01 → no running head; otherwise keep the last one
        // (the band is over an interlude or the footer).
        const first = sections[0].getBoundingClientRect().top;
        if (first > window.innerHeight * 0.5) setActive(null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
    // contextSafe is stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Esc, outside click, tab-out.
  useEffect(() => {
    const root = document.documentElement;
    if (!open) {
      root.removeAttribute("data-contents-open");
      return;
    }
    root.setAttribute("data-contents-open", "");
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node | null;
      if (t && rootRef.current?.contains(t)) return;
      setOpen(false);
      // After the browser's own focus step: back to the button only if the click focused nothing.
      window.setTimeout(() => {
        if (document.activeElement === document.body || !document.activeElement) buttonRef.current?.focus();
      });
    };
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      if (next && rootRef.current?.contains(next)) return;
      if (!next) return; // focus left the window, or a click on plain content (handled above)
      setOpen(false);
    };
    const rootEl = rootRef.current;
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer, true);
    rootEl?.addEventListener("focusout", onFocusOut);
    return () => {
      root.removeAttribute("data-contents-open");
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer, true);
      rootEl?.removeEventListener("focusout", onFocusOut);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="chapter-nav relative hidden shrink-0 lg:flex">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="chapter-list"
        aria-label={ui.contents}
        onClick={() => setOpen((v) => !v)}
        className="chapter-nav-btn inline-flex min-h-11 items-center gap-3 text-(--fg)"
      >
        <span className="label text-(--fg)">{ui.contents}</span>
        <span aria-hidden="true" className="running-head label">
          <span ref={slotA} className="running-head-slot" />
          <span ref={slotB} className="running-head-slot" />
        </span>
        <Icon name="chevron" className="chapter-nav-chevron size-4 shrink-0" strokeWidth={1.6} />
      </button>

      <nav
        ref={panelRef}
        id="chapter-list"
        aria-label={ui.nav.chapters}
        hidden={!open}
        data-surface="paper"
        className="chapter-list absolute left-0 top-full z-(--z-contents) mt-[calc((var(--header-h)-2.75rem)/2)] w-[min(26rem,calc(100vw-2*var(--margin)))] border border-(--rule) py-2"
      >
        <ol>
          {chapters.map((c) => (
            <li key={c.id}>
              <HomeLink
                href={`/#${c.id}`}
                data-chapter-link={c.id}
                onClick={() => setOpen(false)}
                className="chapter-link flex min-h-11 items-center gap-4 px-5 py-2 text-[1rem] text-(--fg)"
              >
                <span aria-hidden="true" className="fig w-6 shrink-0">
                  {c.n}
                </span>
                <span>{brand(c.label)}</span>
              </HomeLink>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
