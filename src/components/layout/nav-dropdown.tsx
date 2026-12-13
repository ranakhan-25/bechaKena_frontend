"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import type { LandingNavLink } from "@/components/landing/landing-content";
import { GradientDefs } from "@/components/ui/gradient-defs";
import { menuMotionClass } from "@/components/ui/motion";
import { cn } from "@/lib/utils/cn";

type NavChild = NonNullable<LandingNavLink["children"]>[number];

/**
 * Navbar dropdown for the Shop menu (user rule, 2026-12-13): the
 * desktop navbar Shop item opens a dropdown — সব পণ্য / সব ব্যবসা /
 * মার্কেটসমূহ — and the mobile hamburger menu expands the same
 * items as a submenu. One shared component pair so the landing and
 * dashboard navbars (the same SiteHeader) can never drift apart.
 *
 * Desktop: opens on hover and on click, keyboard accessible
 * (ArrowDown opens + focuses the first item, Escape closes and
 * returns focus), closes on outside click and on route change.
 * Animation reuses the shared menu motion timing; the panel stays
 * mounted so opening AND closing are smooth, `inert` while closed.
 */

/** Small arch-badge icons, in dropdown order: products, businesses, markets. */
const childIconPaths = [
  // box (products)
  "M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8",
  // storefront (businesses)
  "M4 7l1.5-3h13L20 7M4 7v13h16V7M9.5 20v-5.5h5V20",
  // location pin (markets)
  "M12 21s-7-5.6-7-11a7 7 0 1 1 14 0c0 5.4-7 11-7 11z",
];

function ChildIcon({ index, className }: { index: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bk-arch flex shrink-0 items-center justify-center bg-gradient-to-br from-emerald-700 via-teal-600 to-amber-500 text-white shadow-sm",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[55%] w-[55%]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={childIconPaths[index] ?? childIconPaths[0]} />
        {index === 2 ? <circle cx="12" cy="10" r="2.6" /> : null}
      </svg>
    </span>
  );
}

function Chevron({ open, gradientId }: { open: boolean; gradientId: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={cn("h-4 w-4 shrink-0 transition-transform", menuMotionClass, open && "rotate-180")}
      fill="none"
      stroke={`url(#${gradientId})`}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <GradientDefs id={gradientId} />
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function DesktopNavDropdown({
  label,
  items,
  menuLabel,
}: {
  label: string;
  items: NavChild[];
  menuLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const pinnedRef = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const panelId = useId();
  const pathname = usePathname();
  const isActive = items.some((item) => pathname === item.href);

  const close = () => {
    pinnedRef.current = false;
    setOpen(false);
  };

  // Close on route change (adjust state during render, per React docs).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    if (open) setOpen(false);
  }

  // Close on outside click / Escape while open.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleClick = () => {
    if (open && !pinnedRef.current) {
      // Opened by hover: first click pins it open instead of closing.
      pinnedRef.current = true;
      return;
    }
    pinnedRef.current = !open;
    setOpen(!open);
  };

  const handleButtonKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      pinnedRef.current = true;
      setOpen(true);
      requestAnimationFrame(() => {
        panelRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
      });
    }
  };

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={() => {
        if (!open) pinnedRef.current = false;
        setOpen(true);
      }}
      onMouseLeave={() => {
        if (!pinnedRef.current) setOpen(false);
      }}
      onBlur={(event) => {
        if (!pinnedRef.current && !rootRef.current?.contains(event.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        onKeyDown={handleButtonKeyDown}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={panelId}
        className={cn(
          "flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition hover:bg-emerald-50 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600",
          isActive || open ? "bg-emerald-50 text-emerald-800" : "text-stone-700",
        )}
      >
        {label}
        <Chevron open={open} gradientId={gradientId} />
      </button>

      <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2">
        <div
          ref={panelRef}
          id={panelId}
          role="menu"
          aria-label={menuLabel}
          inert={!open}
          aria-hidden={!open}
          className={cn(
            "w-72 rounded-lg border border-emerald-900/10 bg-white p-1.5 shadow-xl shadow-emerald-900/10 transition-[opacity,transform,visibility]",
            menuMotionClass,
            open
              ? "visible translate-y-0 opacity-100"
              : "invisible pointer-events-none -translate-y-1 opacity-0",
          )}
        >
          {items.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              onClick={close}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600",
                pathname === item.href && "bg-emerald-50",
              )}
            >
              <ChildIcon index={index} className="h-9 w-9" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-stone-800">{item.label}</span>
                <span className="block truncate text-xs text-stone-500">{item.description}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MobileNavSubmenu({
  label,
  items,
  menuLabel,
  parentOpen,
  itemClass,
  onNavigate,
}: {
  label: string;
  items: NavChild[];
  menuLabel: string;
  /** Hamburger menu state — submenu resets whenever it closes. */
  parentOpen: boolean;
  itemClass: string;
  onNavigate: () => void;
}) {
  const [open, setOpen] = useState(false);
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const panelId = useId();
  const pathname = usePathname();
  const isActive = items.some((item) => pathname === item.href);

  // Reset the submenu whenever the hamburger menu closes (adjust
  // state during render, per React docs).
  const [lastParentOpen, setLastParentOpen] = useState(parentOpen);
  if (parentOpen !== lastParentOpen) {
    setLastParentOpen(parentOpen);
    if (!parentOpen && open) setOpen(false);
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={panelId}
        className={cn(
          itemClass,
          "flex w-full items-center justify-between gap-2 text-left",
          (isActive || open) && "bg-emerald-50 text-emerald-800",
        )}
      >
        {label}
        <Chevron open={open} gradientId={gradientId} />
      </button>

      <div
        id={panelId}
        role="menu"
        aria-label={menuLabel}
        inert={!open}
        aria-hidden={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity,visibility]",
          menuMotionClass,
          open ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-1 py-1 pl-3">
            {items.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                role="menuitem"
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800",
                  pathname === item.href && "bg-emerald-50 text-emerald-800",
                )}
              >
                <ChildIcon index={index} className="h-7 w-7" />
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
