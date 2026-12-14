"use client";

import Image from "next/image";
import Link from "next/link";

import { landingContainerClass } from "@/components/landing/landing-section";
import {
  landingContentByLanguage,
  landingNavLinksByLanguage,
} from "@/components/landing/landing-content";
import { useLanguage } from "@/lib/i18n/language-context";
import {
  footerLogoSrc,
  useFooterContent,
  useLogoContactContent,
} from "@/lib/config/landing-settings";
import { sectionBackground } from "@/lib/config/section-theme";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

export function SiteFooter() {
  const { language, t } = useLanguage();
  const content = landingContentByLanguage[language];
  const { brand } = content;
  const { footer, background } = useFooterContent(language);
  const logoContact = useLogoContactContent();
  const address = language === "bn" ? logoContact.addressBn : logoContact.addressEn;
  const socials = Object.entries(logoContact.socials).filter(([, url]) => url);
  const landingNavLinks = landingNavLinksByLanguage[language];

  return (
    <footer
      className="relative overflow-hidden border-t border-emerald-900/10 text-stone-800"
      style={{
        background:
          background?.backgroundType === "colour"
            ? background.backgroundColor
            : sectionBackground("footer"),
      }}
    >
      {background?.backgroundType === "image" && background.backgroundImage ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <Image
            src={background.backgroundImage}
            alt=""
            fill
            sizes="100vw"
            className="scale-110 object-cover"
            style={{ filter: `blur(${background.backgroundBlurPx}px)` }}
          />
          <div className="absolute inset-0 bg-white/75" />
        </div>
      ) : null}
      <div className={cn(landingContainerClass, "relative z-10 grid gap-6 py-7 sm:grid-cols-2 sm:gap-8 sm:py-8 lg:grid-cols-4")}>
        <div className="lg:col-span-2">
          <Link href={routes.home} className="flex items-center gap-2.5" aria-label={`${brand} — ${t.common.home}`}>
            <Image
              src={footerLogoSrc(logoContact)}
              alt={brand}
              width={210}
              height={53}
              unoptimized={footerLogoSrc(logoContact).endsWith(".svg")}
              className="h-11 w-auto max-w-[210px] object-contain sm:h-12"
            />
          </Link>
          <p className="mt-2 max-w-md text-sm leading-[1.55] text-stone-600 sm:mt-3 sm:text-base">{footer.description}</p>
          {logoContact.email || logoContact.phones.length || address || socials.length ? (
            <address className="mt-3 space-y-1 text-sm not-italic text-stone-600">
              {address ? <p>{address}</p> : null}
              {logoContact.phones.map((phone) => (
                <p key={phone}>
                  <a href={`tel:${phone}`} className="transition hover:text-emerald-800">{phone}</a>
                </p>
              ))}
              {logoContact.email ? (
                <p>
                  <a href={`mailto:${logoContact.email}`} className="transition hover:text-emerald-800">
                    {logoContact.email}
                  </a>
                </p>
              ) : null}
              {socials.length ? (
                <p className="flex flex-wrap gap-3 pt-1">
                  {socials.map(([name, url]) => (
                    <a key={name} href={url} target="_blank" rel="noreferrer" className="font-semibold capitalize text-emerald-800 transition hover:text-emerald-950">
                      {name}
                    </a>
                  ))}
                </p>
              ) : null}
            </address>
          ) : null}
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
      <div className="relative z-10 border-t border-emerald-900/10">
        <div className={cn(landingContainerClass, "py-4 text-center text-sm text-stone-500")}>
          {footer.note}
        </div>
      </div>
      {background?.showBottomImage && background.bottomImage ? (
        <div className={cn(landingContainerClass, "relative z-10 pb-5 sm:pb-6")}>
          <Image
            src={background.bottomImage}
            alt={language === "bn" ? background.bottomImageAltBn : background.bottomImageAltEn}
            width={1280}
            height={220}
            unoptimized={background.bottomImage.endsWith(".svg")}
            className="h-auto w-full rounded-lg object-cover"
          />
        </div>
      ) : null}
    </footer>
  );
}
