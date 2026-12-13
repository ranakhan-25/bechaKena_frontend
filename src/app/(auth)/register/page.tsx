import type { Metadata } from "next";

import { pageMetadata } from "@/lib/config/seo";

import { RegisterPageContent } from "@/components/auth/auth-pages";

export const metadata: Metadata = pageMetadata("register");

export default function Page() {
  return <RegisterPageContent />;
}
