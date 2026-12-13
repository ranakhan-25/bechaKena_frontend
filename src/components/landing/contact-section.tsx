import { landingContent } from "@/components/landing/landing-content";
import { PlaceholderSection } from "@/components/landing/placeholder-section";

/**
 * No fake contact form / invented phone-email-address: static placeholder
 * until admin-manageable contact details exist (CMS phase).
 */
export function ContactSection() {
  return <PlaceholderSection id="contact" className="bg-white" {...landingContent.contact} />;
}
