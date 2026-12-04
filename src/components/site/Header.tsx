"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Elevation } from "@/components/drawings/Elevation";
import { CtaLink } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BUILDINGS, LINKS } from "@/lib/buildings";
import { cn } from "@/lib/utils";
import { Wordmark } from "./kit";
import { Plotted } from "./motion";

/** plan sheet previewed in the Steel Buildings mega menu (matches Plan Room tab P-102) */
const SAMPLE_IDX = 1;
const SAMPLE = BUILDINGS[SAMPLE_IDX];

type NavChild = { label: string; href: string };
type NavItem = {
  label: string;
  href: string;
  children?: NavChild[];
  mega?: boolean;
  external?: boolean;
  /** on-page section ids this menu item "owns" (drives the red you-are-here highlight) */
  sections?: string[];
};

const SCC = "https://steelcommandercorp.com";

export const NAV: NavItem[] = [
  {
    label: "About Us",
    href: `${SCC}/about-us-steel-building-kits/`,
    sections: ["intro", "why", "welcome", "certifications"],
    children: [
      { label: "About Steel Commander", href: `${SCC}/about-us-steel-building-kits/` },
      { label: "Steel Commander Racing Team", href: `${SCC}/steel-commander-racing/` },
      { label: "Office in Nashua, New Hampshire", href: `${SCC}/steel-commander-office-in-nashua-new-hampshire/` },
      { label: "Reviews", href: LINKS.reviews },
    ],
  },
  {
    label: "Steel Buildings",
    href: "#plan-room",
    mega: true,
    sections: ["plan-room", "uses"],
    children: [
      { label: "Commercial Steel Buildings", href: `${SCC}/commercial-steel-buildings-prefab-american-metal-building-kits/` },
      { label: "Steel Building Homes", href: `${SCC}/steel-building-homes/` },
      { label: "Steel Building Kits", href: `${SCC}/steel-building-kits/` },
      { label: "Steel Garage Buildings", href: `${SCC}/steel-garage-buildings/` },
      { label: "Steel Farm Buildings", href: `${SCC}/livestock-steel-buildings/` },
      { label: "Steel Aircraft Hangars", href: `${SCC}/metal-hangar-buildings/` },
      { label: "Metal Horse Barns", href: `${SCC}/metal-horse-barns/` },
      { label: "Agriculture Steel Buildings", href: `${SCC}/agriculture-steel-buildings/` },
      { label: "Steel Warehouse Buildings", href: `${SCC}/steel-warehouse-buildings/` },
      { label: "Recreational Steel Buildings", href: `${SCC}/recreational-steel-buildings/` },
      { label: "Steel Self Storage Building Kits", href: `${SCC}/self-storage-building-kits/` },
    ],
  },
  {
    label: "Products",
    href: `${SCC}/buy-metal-buildings/`,
    sections: ["assembly", "products"],
    children: [
      { label: "All Products", href: `${SCC}/buy-metal-buildings/` },
      { label: "Metal Buildings by Use", href: `${SCC}/metal-buildings-by-use/` },
      { label: "Metal Buildings by State", href: `${SCC}/buildings-by-state/` },
      { label: "Metal Buildings by Size", href: `${SCC}/browse-metal-buildings-by-size/` },
    ],
  },
  {
    label: "Learning Center",
    href: `${SCC}/learning-center/`,
    sections: ["problems", "solution", "faq"],
    children: [
      { label: "Learning Center", href: `${SCC}/learning-center/` },
      { label: "Financing", href: `${SCC}/financing/` },
      { label: "FAQs", href: LINKS.faq },
    ],
  },
  { label: "Design Your Building", href: LINKS.design, external: true, sections: ["services"] },
  { label: "Blog", href: `${SCC}/blog/` },
];

const pad = (n: number) => String(n).padStart(2, "0");

/** Scrollspy: index of the NAV item whose section crosses the reading line (null over hero / CTA / footer). */
function useActiveNav() {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const targets = NAV.flatMap((n, i) => (n.sections ?? []).map((id) => ({ id, i })));
    let hdr = 68;
    let raf = 0;

    const readHdr = () => {
      hdr = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr")) || 68;
    };

    const measure = () => {
      raf = 0;
      // reading line sits a third of the way down the visible area under the header
      const line = hdr + (window.innerHeight - hdr) * 0.33;
      let found: number | null = null;

      for (const { id, i } of targets) {
        const r = document.getElementById(id)?.getBoundingClientRect();
        if (r && r.top <= line && r.bottom > line) {
          found = i;
          break;
        }
      }

      setActive(found);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    const onResize = () => {
      readHdr();
      schedule();
    };

    readHdr();
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return active;
}

function Chevron({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 10 6" className={cn("h-1.5 w-2.5 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M1 1l4 4 4-4" />
    </svg>
  );
}

function SmallArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("h-3.5 w-3.5 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  );
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("h-3.5 w-3.5", className)} fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 1.5h3l1.2 3.4-1.8 1.2a8 8 0 0 0 4.5 4.5l1.2-1.8 3.4 1.2v3a1.5 1.5 0 0 1-1.6 1.5A12.5 12.5 0 0 1 1.5 3.1 1.5 1.5 0 0 1 3 1.5z" />
    </svg>
  );
}

/** One submenu "button" row inside a dropdown */
function SubLink({
  c,
  idx,
  onPick,
  className,
}: {
  c: NavChild;
  idx: string;
  onPick: () => void;
  className?: string;
}) {
  const external = c.href.startsWith("http") && !c.href.startsWith(SCC);

  return (
    <a
      href={c.href}
      onClick={onPick}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className={cn(
        "group/item relative flex min-h-[46px] items-center justify-between gap-2 border-b border-rule-soft px-4 py-2.5 font-tech text-[15px] font-semibold uppercase leading-[1.1] tracking-[0.04em] text-graphite outline-none transition-colors duration-200 last:border-b-0 hover:bg-paper-3 hover:text-ink focus-visible:bg-paper-3 focus-visible:text-ink",
        className,
      )}
    >
      <span className="absolute inset-y-0 left-0 w-[3px] origin-center scale-y-0 bg-scc transition-transform duration-300 group-hover/item:scale-y-100 group-focus-visible/item:scale-y-100" />
      <span className="flex items-baseline gap-3">
        <span className="mono w-7 shrink-0 text-[10px] font-normal tracking-normal text-pencil transition-colors group-hover/item:text-scc">
          {idx}
        </span>
        <span>{c.label}</span>
      </span>
      <SmallArrow className="-translate-x-1 text-pencil opacity-60 transition-all duration-300 group-hover/item:translate-x-0 group-hover/item:text-scc group-hover/item:opacity-100" />
    </a>
  );
}

/** Dropdown panel: dark sheet with a red top rule (matches the steel/red brand) */
function Panel({
  item,
  i,
  open,
  align,
  onPick,
}: {
  item: NavItem;
  i: number;
  open: boolean;
  align: "left" | "right";
  onPick: () => void;
}) {
  // the mega menu's plan-sheet drawing only mounts after the first open
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (open) setSeen(true);
  }, [open]);

  if (!item.children) return null;

  const head = (
    <div className="flex items-center justify-between border-b border-rule px-4 py-2.5">
      <span className="mono-label text-[10px] text-pencil">
        <span className="text-scc">{pad(i + 1)}</span> / {item.label}
      </span>
      <span className="mono text-[10px] text-pencil">{pad(item.children.length)} links</span>
    </div>
  );

  return (
    <div
      id={`nav-panel-${i}`}
      className={cn(
        "absolute top-full z-50 transition-[opacity,transform,visibility] duration-300 [transition-timing-function:cubic-bezier(.2,.7,.1,1)]",
        open ? "visible translate-y-0 opacity-100" : "invisible pointer-events-none -translate-y-1 opacity-0",
        // mega: -1px each side so its border sits on the header's own hairlines (no doubled edge)
        item.mega ? "-inset-x-px" : cn("w-[min(320px,calc(100vw_-_24px))]", align === "left" ? "left-0" : "right-0"),
      )}
    >
      <div className="border border-t-0 border-rule bg-paper-2 shadow-[0_28px_60px_-24px_rgba(0,0,0,.85)]">
        <div className="h-[3px] bg-scc" />
        {item.mega ? (
          /* fixed promo widths keep every link on one line: 2 cols on lg, 3 cols from xl
             (at 1280 a 264px promo leaves ~338px cells for "Steel Self Storage Building Kits") */
          <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_264px] min-[1400px]:grid-cols-[minmax(0,1fr)_340px]">
            <div className="flex min-w-0 flex-col overflow-hidden">
              {head}
              {/* table of cells; negative margins tuck the outer hairlines under the panel border */}
              <div className="-mb-px -mr-px grid sm:grid-cols-2 xl:grid-cols-3">
                {item.children.map((c, j) => (
                  <SubLink key={c.label} c={c} idx={`${pad(i + 1)}.${pad(j + 1)}`} onPick={onPick} className="border-r" />
                ))}
                <a
                  href={`${SCC}/metal-buildings-by-use/`}
                  onClick={onPick}
                  className="group/all flex min-h-[46px] items-center justify-between gap-3 border-b border-r border-scc-dark bg-scc px-4 py-2.5 font-tech text-[15px] font-semibold uppercase leading-[1.1] tracking-[0.04em] text-white outline-none transition-colors duration-200 hover:bg-scc-dark focus-visible:bg-scc-dark"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="mono w-7 shrink-0 text-[10px] font-normal tracking-normal text-white/70">All</span>
                    <span>All building types</span>
                  </span>
                  <SmallArrow className="transition-transform duration-300 group-hover/all:translate-x-0.5" />
                </a>
              </div>
              <div className="mt-auto hidden items-center justify-between gap-4 border-t border-rule px-4 py-3 lg:flex">
                <span className="mono-label min-w-0 truncate text-[10px] text-pencil">
                  <span className="hidden xl:inline">Stamped for your state&apos;s codes · </span>
                  American-made · Shipped factory direct
                </span>
                <a
                  href={LINKS.phone}
                  className="group/ph flex shrink-0 items-baseline gap-2 whitespace-nowrap font-tech text-[16px] font-bold tracking-[0.02em] text-ink"
                >
                  <span className="mono-label text-[10px] font-normal text-pencil">Call an expert</span>
                  <span className="transition-colors group-hover/ph:text-scc">{LINKS.phoneLabel}</span>
                </a>
              </div>
            </div>
            <div className="hidden min-w-0 flex-col border-l border-rule bg-grid p-6 lg:flex xl:p-5 min-[1400px]:p-6">
              <div className="flex items-center justify-between">
                <span className="mono-label text-[10px] text-scc">Plan room</span>
                <span className="mono text-[10px] text-pencil">{pad(BUILDINGS.length)} sheets</span>
              </div>
              <p className="h-display mt-3 text-[24px] text-ink xl:text-[22px] min-[1400px]:text-[26px]">
                Browse {BUILDINGS.length} sample plan sheets with elevations + floor plans
              </p>

              {/* mini plan sheet: fills the taller two-row (lg) panel; dropped on the compact single-row xl panel */}
              <a
                href="#plan-room"
                onClick={onPick}
                aria-label={`Open plan room: ${SAMPLE.name}`}
                className="theme-paper group/sheet relative mt-4 flex min-h-[104px] flex-1 flex-col border border-rule bg-paper outline-none transition-colors hover:border-scc focus-visible:border-scc xl:hidden"
              >
                <div className="relative min-h-0 flex-1 bg-grid">
                  {seen && (
                    <Plotted start={open} className="absolute inset-x-2 inset-y-1.5" opts={{ total: 0.9, dur: 0.6, delay: 0.12 }}>
                      <Elevation
                        spec={SAMPLE.elev}
                        pad={1.5}
                        basePx={250}
                        className="absolute inset-0 h-full w-full"
                        title={`${SAMPLE.name} front elevation`}
                      />
                    </Plotted>
                  )}
                </div>
                <span className="mono-label flex items-center justify-between gap-2 border-t border-rule px-2 py-1 text-[9px] text-graphite">
                  <span className="truncate">
                    <span className="text-scc">P-{101 + SAMPLE_IDX}</span> · {SAMPLE.tab}
                  </span>
                  <span className="shrink-0">{SAMPLE.size}</span>
                </span>
              </a>

              <div className="grid gap-2 pt-4 xl:mt-auto">
                <CtaLink href="#plan-room" size="sm" variant="ink" onClick={onPick} className="w-full justify-between">
                  Open plan room
                </CtaLink>
                <CtaLink
                  href={LINKS.design}
                  size="sm"
                  variant="outline"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full justify-between"
                >
                  3D designer
                </CtaLink>
              </div>
            </div>
          </div>
        ) : (
          <>
            {head}
            <div>
              {item.children.map((c, j) => (
                <SubLink key={c.label} c={c} idx={`${pad(i + 1)}.${j + 1}`} onPick={onPick} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Primary nav. "bar" = inline in the single desktop row (xl+),
 * "row" = full-width second row of evenly spaced buttons (sm → lg).
 */
function NavBar({
  variant,
  active,
  className,
}: {
  variant: "bar" | "row";
  active: number | null;
  className?: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const viaHover = useRef(false);

  const close = useCallback(() => {
    window.clearTimeout(timer.current);
    setOpen(null);
  }, []);

  useEffect(() => {
    if (open === null) return;
    const y0 = window.scrollY;

    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const btn = root.current?.querySelector<HTMLButtonElement>(`[data-nav-trigger="${open}"]`);
        close();
        btn?.focus();
      }
    };

    const onScroll = () => {
      if (Math.abs(window.scrollY - y0) > 120) close();
    };

    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open, close]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const row = variant === "row";

  return (
    <nav
      ref={root}
      aria-label="Primary"
      // not positioned on purpose: the mega panel spans the whole header row
      className={cn("flex items-stretch", row ? "w-full" : "h-full", className)}
    >
      {NAV.map((n, i) => {
        const isOpen = open === i;
        const isActive = active === i;
        const label = (
          <>
            <span
              className={cn(
                "mono hidden text-[10px] font-normal tracking-normal text-pencil transition-colors group-hover/nav:text-scc",
                row ? "lg:inline" : "2xl:inline",
                (isOpen || isActive) && "text-scc",
              )}
            >
              {pad(i + 1)}
            </span>
            <span className={cn("leading-[1.02]", !row && "max-w-[7.5em] 2xl:max-w-none")}>{n.label}</span>
          </>
        );

        const cell = cn(
          "group/nav relative flex h-full w-full items-center justify-center gap-2 font-tech font-semibold uppercase tracking-[0.06em] outline-none transition-colors duration-200",
          "text-graphite hover:bg-paper-2 hover:text-ink focus-visible:bg-paper-2 focus-visible:text-ink",
          row ? "px-2 text-center text-[13px] md:text-[14px] lg:text-[15px]" : "px-3.5 text-center text-[14px] 2xl:px-4 2xl:text-[15px]",
          // you-are-here: white label over a red glow rising from the red bar
          isActive && "text-ink bg-[linear-gradient(to_top,rgba(210,35,42,.42),rgba(210,35,42,.12)_60%,rgba(210,35,42,.04))]",
          isOpen && "bg-paper-2 text-ink",
        );

        /* small red registration tick at the top of the active cell */
        const marker = (
          <span
            aria-hidden
            className={cn(
              "absolute left-1/2 top-0 h-[5px] w-[5px] -translate-x-1/2 bg-scc transition-[opacity,transform] duration-300",
              isActive ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0",
            )}
          />
        );

        const bar = (
          <span
            className={cn(
              "absolute inset-x-0 bottom-0 h-[3px] origin-left bg-scc transition-transform duration-300 [transition-timing-function:cubic-bezier(.7,0,.2,1)]",
              isOpen || isActive ? "scale-x-100" : "scale-x-0 group-hover/nav:scale-x-100 group-focus-visible/nav:scale-x-100",
            )}
          />
        );

        return (
          <div
            key={n.label}
            data-nav={i}
            className={cn(
              "border-l border-rule last:border-r",
              row ? "flex-1 first:border-l-0 last:border-r-0" : "h-full",
              !n.mega && "relative",
            )}
            onPointerEnter={(e) => {
              if (e.pointerType !== "mouse" || !n.children) return;
              window.clearTimeout(timer.current);
              if (open !== i) viaHover.current = true;
              setOpen(i);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== "mouse" || !n.children) return;
              window.clearTimeout(timer.current);
              timer.current = window.setTimeout(() => setOpen((o) => (o === i ? null : o)), 140);
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen((o) => (o === i ? null : o));
            }}
          >
            {n.children ? (
              <button
                type="button"
                data-nav-trigger={i}
                aria-expanded={isOpen}
                aria-controls={`nav-panel-${i}`}
                aria-current={isActive ? "true" : undefined}
                onClick={() => {
                  if (isOpen && viaHover.current) viaHover.current = false;
                  else setOpen((o) => (o === i ? null : i));
                  viaHover.current = false;
                }}
                className={cell}
              >
                {marker}
                {label}
                <Chevron className={cn("text-scc transition-transform duration-300", isOpen && "rotate-180")} />
                {bar}
              </button>
            ) : (
              <a
                href={n.href}
                target={n.external ? "_blank" : undefined}
                rel={n.external ? "noreferrer" : undefined}
                aria-current={isActive ? "true" : undefined}
                className={cell}
              >
                {marker}
                {label}
                {n.external && (
                  <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 shrink-0 text-scc" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M4 1.5h6.5V8M10.5 1.5 2 10" />
                  </svg>
                )}
                {bar}
              </a>
            )}
            <Panel item={n} i={i} open={isOpen} align={i >= 3 ? "right" : "left"} onPick={close} />
          </div>
        );
      })}
    </nav>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const active = useActiveNav();

  useEffect(() => {
    let last = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 600);
        last = y;
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "theme-ink sticky top-0 z-50 border-b border-rule bg-paper transition-[transform,box-shadow] duration-500 [transition-timing-function:cubic-bezier(.7,0,.2,1)]",
        scrolled && "shadow-[0_14px_30px_-20px_rgba(0,0,0,.75)]",
        hidden && "-translate-y-full",
      )}
    >
      {/* Row 1: brand + (xl) nav + actions */}
      <div className="relative mx-auto flex h-16 max-w-[1440px] items-stretch justify-between gap-4 border-x border-rule px-4 sm:px-6 xl:h-[76px] xl:gap-6">
        <Link href="/" aria-label="Steel Commander Corp home" className="flex shrink-0 items-center">
          <Wordmark />
        </Link>

        <NavBar variant="bar" active={active} className="hidden flex-1 justify-center xl:flex" />

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          {/* wide screens: phone button + number with the 844.SCC.IRON vanity beside it */}
          <a
            href={LINKS.phone}
            aria-label={`Call ${LINKS.phoneLabel} (${LINKS.phoneVanity})`}
            className="group hidden items-center gap-3 lg:flex xl:hidden 2xl:flex"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-rule transition-colors group-hover:border-scc group-hover:bg-scc">
              <PhoneIcon className="text-scc transition-colors group-hover:text-white" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-tech text-[19px] font-bold tracking-[0.02em] text-ink transition-colors group-hover:text-scc">
                {LINKS.phoneLabel}
              </span>
              <span className="mono mt-[5px] flex items-center gap-1.5 text-[10.5px] tracking-[0.16em] text-scc">
                <span className="h-px w-3 bg-scc" />
                {LINKS.phoneVanity}
              </span>
            </span>
          </a>
          {/* compact phone button: icon only on phones + the crowded xl row; tablets get number + vanity */}
          <a
            href={LINKS.phone}
            aria-label={`Call ${LINKS.phoneLabel} (${LINKS.phoneVanity})`}
            className="group flex h-10 items-stretch border border-rule text-ink transition-colors hover:border-scc hover:bg-scc hover:text-white lg:hidden xl:flex 2xl:hidden"
          >
            <span className="flex w-[38px] items-center justify-center">
              <PhoneIcon className="text-scc transition-colors group-hover:text-white" />
            </span>
            <span className="hidden flex-col justify-center border-l border-dashed border-rule pl-2.5 pr-3 leading-none transition-colors group-hover:border-white/40 sm:flex xl:hidden">
              <span className="font-tech text-[15px] font-bold tracking-[0.02em]">{LINKS.phoneLabel}</span>
              <span className="mono mt-[4px] flex items-center gap-1 text-[9px] tracking-[0.14em] text-scc transition-colors group-hover:text-white/85">
                <span className="h-px w-2 bg-current" />
                {LINKS.phoneVanity}
              </span>
            </span>
          </a>
          <CtaLink href={LINKS.quote} size="sm" className="hidden h-10 sm:inline-flex">
            Get a Free Quote
          </CtaLink>

          {/* phones: slide-out menu */}
          <Sheet>
            <SheetTrigger
              className="flex h-10 w-10 items-center justify-center border border-rule text-ink transition-colors hover:border-scc sm:hidden"
              aria-label="Open menu"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M2 6h16M2 14h16" />
              </svg>
            </SheetTrigger>
            <SheetContent
              side="right"
              data-lenis-prevent
              className="theme-ink flex w-[88%] flex-col overflow-y-auto border-l border-rule bg-paper p-0 text-ink sm:max-w-sm"
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="flex h-16 shrink-0 items-center border-b border-rule px-5">
                <Wordmark />
              </div>
              <div className="h-[3px] shrink-0 bg-scc" />
              <nav aria-label="Mobile" className="flex flex-col">
                {NAV.map((n, i) =>
                  n.children ? (
                    <details key={n.label} className="group/d border-b border-rule">
                      <summary
                        aria-current={active === i ? "true" : undefined}
                        className={cn(
                          "relative flex cursor-pointer list-none items-center justify-between px-5 py-4 font-tech text-lg font-semibold uppercase tracking-[0.05em] text-ink transition-colors group-open/d:bg-paper-2 [&::-webkit-details-marker]:hidden",
                          active === i && "bg-[linear-gradient(to_right,rgba(210,35,42,.2),transparent_70%)]",
                        )}
                      >
                        {active === i && <span className="absolute inset-y-0 left-0 w-[3px] bg-scc" />}
                        <span className="flex items-center">
                          <span className={cn("mono mr-3 text-[11px] font-normal", active === i ? "text-scc" : "text-pencil")}>
                            {pad(i + 1)}
                          </span>
                          {n.label}
                          {active === i && <span className="mono-label ml-3 text-[9px] text-scc">Viewing</span>}
                        </span>
                        <span className="flex h-7 w-7 items-center justify-center border border-rule text-scc transition-all group-open/d:rotate-45 group-open/d:border-scc group-open/d:bg-scc group-open/d:text-white">
                          +
                        </span>
                      </summary>
                      <div className="border-t border-rule bg-paper-2">
                        {n.children.map((c, j) => (
                          <SheetClose asChild key={c.label}>
                            <a
                              href={c.href}
                              className="group/m relative flex items-center justify-between border-b border-rule-soft py-3 pl-12 pr-5 font-tech text-[15px] font-semibold uppercase tracking-[0.04em] text-graphite last:border-b-0 hover:bg-paper-3 hover:text-ink"
                            >
                              <span className="absolute inset-y-0 left-0 w-[3px] scale-y-0 bg-scc transition-transform group-hover/m:scale-y-100" />
                              <span>
                                <span className="mono mr-2.5 text-[10px] font-normal text-pencil">
                                  {pad(i + 1)}.{j + 1}
                                </span>
                                {c.label}
                              </span>
                              <SmallArrow className="text-scc" />
                            </a>
                          </SheetClose>
                        ))}
                      </div>
                    </details>
                  ) : (
                    <SheetClose asChild key={n.label}>
                      <a
                        href={n.href}
                        target={n.external ? "_blank" : undefined}
                        rel={n.external ? "noreferrer" : undefined}
                        aria-current={active === i ? "true" : undefined}
                        className={cn(
                          "relative flex items-center justify-between border-b border-rule px-5 py-4 font-tech text-lg font-semibold uppercase tracking-[0.05em] text-ink hover:text-scc",
                          active === i && "bg-[linear-gradient(to_right,rgba(210,35,42,.2),transparent_70%)]",
                        )}
                      >
                        {active === i && <span className="absolute inset-y-0 left-0 w-[3px] bg-scc" />}
                        <span className="flex items-center">
                          <span className={cn("mono mr-3 text-[11px] font-normal", active === i ? "text-scc" : "text-pencil")}>
                            {pad(i + 1)}
                          </span>
                          {n.label}
                          {active === i && <span className="mono-label ml-3 text-[9px] text-scc">Viewing</span>}
                        </span>
                        <SmallArrow className="text-scc" />
                      </a>
                    </SheetClose>
                  ),
                )}
              </nav>
              <div className="mt-auto flex flex-col gap-3 p-5">
                <span className="mono-label text-[10px] text-pencil">Give us a call today</span>
                <a href={LINKS.phone} className="flex flex-col font-tech text-3xl font-bold leading-none text-ink">
                  {LINKS.phoneLabel}
                  <span className="mono mt-2 text-[12px] font-normal tracking-[0.16em] text-scc">{LINKS.phoneVanity}</span>
                </a>
                <CtaLink href={LINKS.quote}>Get a Free Quote</CtaLink>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Row 2 (tablet → laptop): every menu button across the full width */}
      <div className="hidden border-t border-rule sm:block xl:hidden">
        <div className="relative mx-auto flex h-12 max-w-[1440px] border-x border-rule">
          <NavBar variant="row" active={active} />
        </div>
      </div>
    </header>
  );
}
