"use client";

import Image from "next/image";

import {
  pageBannerContentByLanguage,
  type PageBannerContent,
  type PageBannerKey,
} from "@/components/banners/banner-content";
import { landingContainerClass } from "@/components/landing/landing-section";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Page banner section (user rule, 2026-12-13): every navbar-menu page
 * starts with a banner, and every banner has a DIFFERENT UI design —
 * no copy-paste identical banner. Each menu page is banner section +
 * a content section named after that menu. Home keeps its hero as its
 * banner. Copy/images come from banner-content.ts (admin CMS later).
 * Shared rules: rounded-lg, light/no black background, mobile-compact,
 * section spacing py-5 sm:py-8, readable text over images.
 */
export function PageBanner({ page }: { page: PageBannerKey }) {
  const { language } = useLanguage();
  const content = pageBannerContentByLanguage[language][page];

  switch (page) {
    case "products":
      return <ProductsBanner content={content} />;
    case "businesses":
      return <BusinessesBanner content={content} />;
    case "markets":
      return <MarketsBanner content={content} />;
    case "about":
      return <AboutBanner content={content} />;
    case "packages":
      return <PackagesBanner content={content} />;
    case "contact":
      return <ContactBanner content={content} />;
  }
}

function BannerShell({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("py-5 sm:py-8", className)}>
      <div className={landingContainerClass}>{children}</div>
    </section>
  );
}

function BannerTitle({
  content,
  className,
  subtitleClassName,
}: {
  content: PageBannerContent;
  className?: string;
  subtitleClassName?: string;
}) {
  return (
    <>
      <h1
        className={cn(
          "bk-title pb-1 text-2xl font-extrabold leading-[1.25] sm:text-4xl",
          className,
        )}
      >
        {content.title}
      </h1>
      <p
        className={cn(
          "mt-1.5 text-[15px] leading-[1.55] text-stone-600 sm:mt-2 sm:text-lg",
          subtitleClassName,
        )}
      >
        {content.subtitle}
      </p>
    </>
  );
}

/** Products: split panel — text left, overlapping double-image collage right. */
function ProductsBanner({ content }: { content: PageBannerContent }) {
  const [main, small] = content.images;
  return (
    <BannerShell className="bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="grid items-center gap-4 sm:gap-6 md:grid-cols-2">
        <div className="max-w-xl">
          <BannerTitle content={content} />
        </div>
        <div className="relative mx-auto w-full max-w-md md:max-w-none">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg shadow-md">
            <Image
              src={main.src}
              alt={main.alt}
              fill
              unoptimized
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-4 -left-2 aspect-square w-28 overflow-hidden rounded-lg border-4 border-white shadow-lg sm:-left-4 sm:w-36">
            <Image
              src={small.src}
              alt={small.alt}
              fill
              unoptimized
              sizes="144px"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </BannerShell>
  );
}

/** Businesses: full-width background image, text bottom-left over overlay. */
function BusinessesBanner({ content }: { content: PageBannerContent }) {
  const [bg] = content.images;
  return (
    <BannerShell>
      <div className="relative overflow-hidden rounded-lg shadow-md">
        <div className="relative h-52 sm:h-72">
          <Image
            src={bg.src}
            alt={bg.alt}
            fill
            unoptimized
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-blue-950/70 via-blue-900/35 to-blue-100/20"
          />
          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
            <div className="max-w-2xl [text-shadow:0_1px_10px_rgb(23_37_84/0.55)]">
              <h1 className="pb-1 font-display text-2xl font-extrabold leading-[1.25] text-white sm:text-4xl">
                {content.title}
              </h1>
              <p className="mt-1.5 text-[15px] leading-[1.55] text-white sm:mt-2 sm:text-lg">
                {content.subtitle}
              </p>
            </div>
          </div>
        </div>
      </div>
    </BannerShell>
  );
}

/** Markets: text left, three arch-shaped images right. */
function MarketsBanner({ content }: { content: PageBannerContent }) {
  return (
    <BannerShell className="bg-gradient-to-br from-sky-50 via-cyan-50 to-emerald-50">
      <div className="grid items-center gap-4 sm:gap-6 md:grid-cols-2">
        <div className="max-w-xl">
          <BannerTitle content={content} />
        </div>
        <div className="mx-auto grid w-full max-w-md grid-cols-3 gap-2.5 sm:gap-3 md:max-w-none">
          {content.images.map((image, index) => (
            <div
              key={image.src}
              className={cn(
                "relative aspect-[3/4] overflow-hidden rounded-b-lg rounded-t-[999px] shadow-md",
                index === 1 && "translate-y-3 sm:translate-y-4",
              )}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                unoptimized
                priority={index === 0}
                sizes="(max-width: 768px) 33vw, 17vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </BannerShell>
  );
}

/** About: centred text on light gradient, three-image strip below. */
function AboutBanner({ content }: { content: PageBannerContent }) {
  return (
    <BannerShell className="bg-gradient-to-b from-emerald-50 via-white to-teal-50">
      <div className="mx-auto max-w-2xl text-center">
        <BannerTitle content={content} />
      </div>
      <div className="mx-auto mt-4 grid max-w-3xl grid-cols-3 gap-2.5 sm:mt-5 sm:gap-3">
        {content.images.map((image, index) => (
          <div
            key={image.src}
            className={cn(
              "relative aspect-[4/3] overflow-hidden rounded-lg shadow-sm",
              index === 1 && "-translate-y-2 sm:-translate-y-3",
            )}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              unoptimized
              priority={index === 0}
              sizes="(max-width: 768px) 33vw, 256px"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </BannerShell>
  );
}

/** Packages: warm gradient panel, tilted framed image left, text right. */
function PackagesBanner({ content }: { content: PageBannerContent }) {
  const [image] = content.images;
  return (
    <BannerShell>
      <div className="overflow-hidden rounded-lg bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 px-4 py-5 shadow-sm sm:px-6 sm:py-8">
        <div className="grid items-center gap-5 sm:gap-8 md:grid-cols-2">
          <div className="relative mx-auto w-full max-w-sm md:max-w-none">
            <div
              aria-hidden="true"
              className="absolute -left-3 -top-3 h-16 w-16 rounded-full bg-gradient-to-br from-amber-300/60 to-orange-300/60 sm:h-20 sm:w-20"
            />
            <div className="relative aspect-[4/3] -rotate-2 overflow-hidden rounded-lg border-4 border-white shadow-lg">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                unoptimized
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
          <div className="max-w-xl">
            <BannerTitle content={content} />
          </div>
        </div>
      </div>
    </BannerShell>
  );
}

/** Contact: centred text, small floating images at the corners. */
function ContactBanner({ content }: { content: PageBannerContent }) {
  const [left, right] = content.images;
  return (
    <BannerShell className="bg-gradient-to-br from-cyan-50 via-sky-50 to-emerald-50">
      <div className="relative overflow-hidden rounded-lg px-4 py-6 sm:px-6 sm:py-10">
        <div className="absolute left-2 top-2 hidden aspect-square w-24 rotate-[-6deg] overflow-hidden rounded-lg border-4 border-white shadow-md sm:block lg:w-28">
          <Image
            src={left.src}
            alt={left.alt}
            fill
            unoptimized
            sizes="112px"
            className="object-cover"
          />
        </div>
        <div className="absolute bottom-2 right-2 hidden aspect-square w-24 rotate-[6deg] overflow-hidden rounded-lg border-4 border-white shadow-md sm:block lg:w-28">
          <Image
            src={right.src}
            alt={right.alt}
            fill
            unoptimized
            sizes="112px"
            className="object-cover"
          />
        </div>
        <div className="relative mx-auto max-w-2xl text-center">
          <BannerTitle content={content} />
        </div>
        <div className="relative mx-auto mt-4 grid max-w-xs grid-cols-2 gap-2.5 sm:hidden">
          {[left, right].map((image) => (
            <div
              key={image.src}
              className="relative aspect-[4/3] overflow-hidden rounded-lg shadow-sm"
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                unoptimized
                sizes="50vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </BannerShell>
  );
}
