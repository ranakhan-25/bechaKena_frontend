"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";

import { contactService } from "@/lib/api/project-api";
import { contactConfig } from "@/lib/config/contact";
import { useContactBannerContent, useLogoContactContent } from "@/lib/config/landing-settings";
import { landingContainerClass } from "@/components/landing/landing-section";
import { useLanguage } from "@/lib/i18n/language-context";
import { useToast } from "@/lib/toast/toast-context";
import type { ContactTopic } from "@/types/contact";

/**
 * Contact page (user example "Contact Amanzzo", 2026-12-13):
 * photo banner with centred title + white wave bottom edge,
 * "Send a Message" form (3 + 2 + full-width rows, orange button),
 * then "Find Out More" with two dark navy cards (user-requested
 * example design for these cards; page body stays light).
 * Social icons render only when a real URL exists in
 * lib/config/contact.ts — none yet, so no fake links are shown.
 * Landing page contact section is a separate component, unchanged.
 */

const inputClass =
  "w-full rounded-lg border border-transparent bg-stone-100 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-500 outline-none transition focus:border-sky-300 focus:bg-sky-50 focus:ring-2 focus:ring-sky-200";

const socialIcons: Record<string, React.ReactNode> = {
  facebook: <path d="M14 8h2.5V4.5H14A4.5 4.5 0 0 0 9.5 9v2.5H7V15h2.5v6H13v-6h2.5l.5-3.5h-3V9a1 1 0 0 1 1-1Z" fill="currentColor" stroke="none" />,
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17" cy="7" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  twitter: <path d="M4 4l7.2 9.3L4.4 20h2.5l5.3-5.3L16.8 20H20l-7.5-9.7L18.9 4h-2.5l-4.7 4.8L8.2 4H4Z" fill="currentColor" stroke="none" />,
};

export function ContactPageContent() {
  const { language, t } = useLanguage();
  const toast = useToast();
  const c = t.contactPage;
  const [sending, setSending] = useState(false);
  const logoContact = useLogoContactContent();
  const socials = Object.entries(logoContact.socials).filter(([, url]) => url);
  const contactAddress = language === "bn" ? logoContact.addressBn : logoContact.addressEn;
  const banner = useContactBannerContent(language);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const topic = String(data.get("topic") ?? "") as ContactTopic | "";
    const orderNumber = String(data.get("orderNumber") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!name || !email || !topic || !message) {
      toast.error(c.requiredError);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error(c.emailError);
      return;
    }
    setSending(true);
    try {
      const result = await contactService.send({
        name,
        email,
        ...(phone ? { phone } : {}),
        topic,
        ...(orderNumber ? { orderNumber } : {}),
        message,
        locale: language,
      });
      toast.success(result.storedLocally ? c.storedLocally : c.sent);
      form.reset();
    } catch {
      toast.error(c.sendFailed);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Banner stays INSIDE the main layout's max-w-7xl width
          (user correction, 2026-12-13: never wider than 7xl), but
          with no extra inner side padding/margin — it fills the
          full container width edge to edge within 7xl. On screens
          wider than 7xl the page side space outside the container
          is expected. Banner exception (user, 2026-12-13): NO
          rounded corners, NO border and NO box shadow on this
          banner — sharp/square edges only. Title
          must NOT use .bk-title: that class paints dark gradient
          text (background-clip:text + transparent colour), which
          overrode text-white and was unreadable on the photo.
          font-display + solid white over a deep-blue overlay. */}
      <section>
          <div className="relative overflow-hidden">
            <div className="relative h-44 sm:h-64">
              <Image
                src={banner.image}
                alt={banner.alt ?? c.bannerAlt}
                fill
                priority
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-blue-950/70 via-blue-950/55 to-teal-950/45"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center px-4 pb-6 text-center sm:pb-8">
                <h1 className="pb-1 font-display text-3xl font-extrabold leading-[1.25] text-white [text-shadow:0_2px_16px_rgba(8,47,73,0.85)] sm:text-5xl">
                  {banner.title ?? c.bannerTitle}
                </h1>
                {banner.subtitle ? (
                  <p className="mt-1.5 max-w-xl text-sm font-medium text-white [text-shadow:0_1px_10px_rgba(8,47,73,0.85)] sm:text-base">
                    {banner.subtitle}
                  </p>
                ) : null}
                {socials.length > 0 ? (
                  <div className="mt-3 flex items-center gap-3">
                    {socials.map(([name, url]) => (
                      <a
                        key={name}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={name}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30"
                      >
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          {socialIcons[name]}
                        </svg>
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
              {/* White wave cut along the banner's bottom edge,
                  spanning the full banner width. */}
              <svg
                aria-hidden="true"
                viewBox="0 0 1440 90"
                preserveAspectRatio="none"
                className="absolute inset-x-0 bottom-0 block h-8 w-full text-white sm:h-11"
              >
                <path
                  d="M0,90 L0,55 C240,95 480,10 720,35 C960,60 1200,95 1440,45 L1440,90 Z"
                  fill="currentColor"
                />
              </svg>
            </div>
          </div>
      </section>

      <section className="bg-white pb-6 pt-2 sm:pb-10">
        <div className={landingContainerClass}>
          <h2 className="bk-title text-center text-2xl font-extrabold text-teal-950 sm:text-3xl">
            {c.sendMessage}
          </h2>
          {logoContact.email || logoContact.phones.length || contactAddress ? (
            <address className="mx-auto mt-3 flex max-w-4xl flex-wrap items-center justify-center gap-x-5 gap-y-1 text-center text-sm not-italic text-stone-600">
              {contactAddress ? <span>{contactAddress}</span> : null}
              {logoContact.phones.map((phone) => (
                <a key={phone} href={`tel:${phone}`} className="transition hover:text-emerald-800">
                  {phone}
                </a>
              ))}
              {logoContact.email ? (
                <a href={`mailto:${logoContact.email}`} className="transition hover:text-emerald-800">
                  {logoContact.email}
                </a>
              ) : null}
            </address>
          ) : null}
          <form id="contact-form" onSubmit={onSubmit} className="mx-auto mt-5 max-w-4xl space-y-3 sm:mt-6">
            <div className="grid gap-3 sm:grid-cols-3">
              <input name="name" placeholder={c.name} aria-label={c.name} className={inputClass} autoComplete="name" />
              <input name="email" type="email" placeholder={c.email} aria-label={c.email} className={inputClass} autoComplete="email" />
              <input name="phone" placeholder={c.phone} aria-label={c.phone} className={inputClass} autoComplete="tel" inputMode="tel" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <select name="topic" defaultValue="" aria-label={c.topicPlaceholder} className={inputClass}>
                <option value="" disabled>
                  {c.topicPlaceholder}
                </option>
                {(Object.keys(c.topics) as ContactTopic[]).map((topic) => (
                  <option key={topic} value={topic}>
                    {c.topics[topic]}
                  </option>
                ))}
              </select>
              <input name="orderNumber" placeholder={c.orderNumber} aria-label={c.orderNumber} className={inputClass} />
            </div>
            <textarea
              name="message"
              placeholder={c.message}
              aria-label={c.message}
              rows={5}
              className={`${inputClass} resize-y`}
            />
            <div className="pt-1 text-center">
              <button
                type="submit"
                disabled={sending}
                className="rounded-lg bg-orange-500 px-8 py-3 text-sm font-bold tracking-wide text-white shadow-sm transition hover:bg-orange-600 disabled:opacity-60"
              >
                {sending ? c.sending : c.sendButton}
              </button>
            </div>
          </form>

          <h2 className="bk-title mt-10 text-center text-2xl font-extrabold text-teal-950 sm:mt-12 sm:text-3xl">
            {c.findOutMore}
          </h2>
          <div className="mx-auto mt-5 grid max-w-4xl gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4">
            <article className="rounded-lg bg-[#0b1f3a] px-5 py-7 text-center text-white shadow-sm sm:py-9">
              <h3 className="bk-title text-xl font-extrabold sm:text-2xl">{c.deliveryTitle}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-white/80">{c.deliveryText}</p>
              <Link
                href={contactConfig.learnMoreHref}
                className="mt-5 inline-block rounded-lg bg-white px-6 py-2.5 text-sm font-bold tracking-wide text-[#0b1f3a] transition hover:bg-amber-100"
              >
                {c.learnMore}
              </Link>
            </article>
            <article className="rounded-lg bg-[#0b1f3a] px-5 py-7 text-center text-white shadow-sm sm:py-9">
              <h3 className="bk-title text-xl font-extrabold sm:text-2xl">{c.faqTitle}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-white/80">{c.faqText}</p>
              <Link
                href={contactConfig.viewFaqsHref}
                className="mt-5 inline-block rounded-lg bg-white px-6 py-2.5 text-sm font-bold tracking-wide text-[#0b1f3a] transition hover:bg-amber-100"
              >
                {c.viewFaqs}
              </Link>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
