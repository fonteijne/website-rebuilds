"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useGsapRunner, motionAllowed, EASE, DUR } from "@/lib/motion";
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
 * - Button: aria-expanded / aria-controls="chapter-list". Its accessible name comes from its
 *   content, i.e. ui.contents ("Contents"; Chrome exposes it uppercased by the .label style, like
 *   every other .label text): the running head and the chevron are aria-hidden. No aria-label, so
 *   the name never differs from the visible label (axe label-content-name-mismatch).
 * - Running head: one IntersectionObserver (rootMargin -45% 0 -50% 0) on section[data-chapter],
 *   plus a trailing 150 ms recompute after scrolling for instant jumps that never cross the band.
 *   Both recompute from geometry. On change the old label goes yPercent 0 → -100 and the new one
 *   100 → 0 (0.3 s expo.out); instant without motion. Above chapter 01 only "Contents" shows. No
 *   React state per change: the label text, aria-current and the tween are DOM writes.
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

  const runGsap = useGsapRunner(rootRef);

  // Running head + aria-current from one IntersectionObserver.
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("section[data-chapter]"));
    if (!sections.length) return;
    let current: string | null = null;
    let front = slotA.current;
    let back = slotB.current;
    // GSAP owns the slots' transforms once it has loaded (yPercent only; an inline CSS transform it
    // finds first is read as y px, hence the y: 0 below). Before that (lib/motion loads GSAP after
    // `load` + idle) the slots are placed with a plain inline transform, without animation.
    const place = (el: HTMLElement | null, percent: number) => {
      if (el) el.style.transform = `translateY(${percent}%)`;
    };
    if (!runGsap((gsap) => gsap.set(back, { yPercent: 100 }))) place(back, 100);

    const swap = (text: string) => {
      if (!front || !back) return;
      const incoming = back;
      const outgoing = front;
      setBranded(incoming, text);
      front = incoming;
      back = outgoing;
      const ran = runGsap((gsap) => {
        gsap.killTweensOf([incoming, outgoing]);
        gsap.set([incoming, outgoing], { y: 0 });
        if (!motionAllowed()) {
          gsap.set(incoming, { yPercent: 0 });
          gsap.set(outgoing, { yPercent: -100 });
          return;
        }
        gsap.fromTo(outgoing, { yPercent: 0 }, { yPercent: -100, duration: DUR.ui, ease: EASE.out });
        gsap.fromTo(incoming, { yPercent: 100 }, { yPercent: 0, duration: DUR.ui, ease: EASE.out });
      });
      if (!ran) {
        place(incoming, 0);
        place(outgoing, -100);
      }
    };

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

    // The active chapter from geometry: the last section whose top is above the band's bottom
    // (50 % of the viewport), or none above chapter 01. Over an interlude or the footer that is the
    // chapter before it. Section tops only (no state kept between calls), so a jump that starts and
    // ends with no chapter in the band (End from the cover, the top from the footer) still lands.
    const recompute = () => {
      const mid = window.innerHeight * 0.5;
      let id: string | null = null;
      for (const s of sections) {
        if (s.getBoundingClientRect().top >= mid) break;
        id = s.id;
      }
      setActive(id);
    };

    const io = new IntersectionObserver(recompute, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => io.observe(s));
    // Instant jumps (End/Home, scrollTo, find-in-page) that never cross the band: the IO above
    // does not fire, so recompute once the scroll has settled (passive, trailing 150 ms).
    let settle = 0;
    const onScroll = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(recompute, 150);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(settle);
    };
    // runGsap is stable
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
