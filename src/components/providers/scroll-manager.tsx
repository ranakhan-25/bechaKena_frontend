"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";

/**
 * Scroll rules (user bug, 2026-12-16): new route opens at the
 * very top; browser back restores the previous position; hash
 * URLs scroll to that section; async data loading never pulls
 * the page down. Root causes fixed alongside: chat
 * scrollIntoView scrolling the whole page, centre-modal focus
 * without preventScroll.
 */
function ScrollManagerInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const key = `${pathname}?${searchParams.toString()}`;
  const first = useRef(true);
  const pop = useRef(false);

  useEffect(() => {
    if ("scrollRestoration" in window.history)
      window.history.scrollRestoration = "manual";
    const onPop = () => { pop.current = true; };
    const onScroll = () => {
      try {
        sessionStorage.setItem(
          `bk-scroll:${window.location.pathname}?${window.location.search}`,
          String(window.scrollY),
        );
      } catch { /* private mode */ }
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      target?.scrollIntoView();
      first.current = false;
      return;
    }
    if (pop.current) {
      pop.current = false;
      let saved = 0;
      try { saved = Number(sessionStorage.getItem(`bk-scroll:${key}`) ?? 0); }
      catch { saved = 0; }
      requestAnimationFrame(() => window.scrollTo(0, saved));
    } else if (!first.current) {
      window.scrollTo(0, 0);
    }
    first.current = false;
  }, [key]);

  return null;
}

export function ScrollManager() {
  return (
    <Suspense fallback={null}>
      <ScrollManagerInner />
    </Suspense>
  );
}
