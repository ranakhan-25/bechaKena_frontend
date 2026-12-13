"use client";

import Link from "next/link";

import { landingContainerClass } from "@/components/landing/landing-section";
import {
  landingContentByLanguage,
  landingNavLinksByLanguage,
} from "@/components/landing/landing-content";
import { useLanguage } from "@/lib/i18n/language-context";
import { sectionBackground } from "@/lib/config/section-theme";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

export function SiteFooter() {
  const { language, t } = useLanguage();
  const content = landingContentByLanguage[language];
  const { brand, brandTagline, footer } = content;
  const landingNavLinks = landingNavLinksByLanguage[language];

  return (
    <footer
      className="border-t border-emerald-900/10 text-stone-800"
      style={{ background: sectionBackground("footer") }}
    >
      <div className={cn(landingContainerClass, "grid gap-7 py-9 sm:grid-cols-2 sm:gap-10 sm:py-12 lg:grid-cols-4")}>
        <div className="lg:col-span-2">
          <Link href={routes.home} className="flex items-center gap-2.5" aria-label={`${brand} — ${t.common.home}`}>
            <span
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center bk-arch bg-emerald-700 text-lg font-bold text-white"
            >
              {t.common.brandShort}
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-bold">{brand}</span>
              <span className="block text-xs text-stone-500">{brandTagline}</span>
            </span>
          </Link>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-600 sm:mt-4 sm:text-base">{footer.description}</p>
        </div>

        <nav aria-label={t.nav.footerLinks}>
          <h2 className="font-semibold">{footer.quickLinksTitle}</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-stone-600">
            {landingNavLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="transition hover:text-emerald-800">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t.nav.dashboardLinks}>
          <h2 className="font-semibold">{footer.dashboardTitle}</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-stone-600">
            {footer.dashboardLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-emerald-800">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={content.auth.login.href} className="transition hover:text-emerald-800">
                {content.auth.login.label}
              </Link>
            </li>
            <li>
              <Link href={content.auth.register.href} className="transition hover:text-emerald-800">
                {content.auth.register.label}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-emerald-900/10">
        <div className={cn(landingContainerClass, "py-5 text-center text-sm text-stone-500")}>
          {footer.note}
        </div>
      </div>
    </footer>
  );
}
