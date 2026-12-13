import Link from "next/link";

import { landingContainerClass } from "@/components/landing/landing-section";
import { landingContent, landingNavLinks } from "@/components/landing/landing-content";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

export function SiteFooter() {
  const { brand, brandTagline, footer } = landingContent;

  return (
    <footer className="bg-emerald-950 text-emerald-50">
      <div className={cn(landingContainerClass, "grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4")}>
        <div className="lg:col-span-2">
          <Link href={routes.home} className="flex items-center gap-2.5" aria-label={`${brand} — হোম`}>
            <span
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-lg font-bold text-white"
            >
              বে
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-bold">{brand}</span>
              <span className="block text-xs text-emerald-200/80">{brandTagline}</span>
            </span>
          </Link>
          <p className="mt-4 max-w-md leading-relaxed text-emerald-100/80">{footer.description}</p>
        </div>

        <nav aria-label="ফুটার লিংক">
          <h2 className="font-semibold">{footer.quickLinksTitle}</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-emerald-100/80">
            {landingNavLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="transition hover:text-white">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="ড্যাশবোর্ড লিংক">
          <h2 className="font-semibold">{footer.dashboardTitle}</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-emerald-100/80">
            {footer.dashboardLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={landingContent.auth.login.href} className="transition hover:text-white">
                {landingContent.auth.login.label}
              </Link>
            </li>
            <li>
              <Link href={landingContent.auth.register.href} className="transition hover:text-white">
                {landingContent.auth.register.label}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className={cn(landingContainerClass, "py-5 text-center text-sm text-emerald-100/70")}>
          {footer.note}
        </div>
      </div>
    </footer>
  );
}
