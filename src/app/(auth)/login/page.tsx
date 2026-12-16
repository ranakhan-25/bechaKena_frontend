import type { Metadata } from "next";

import { pageMetadata } from "@/lib/config/seo";

import { LoginPageContent } from "@/components/auth/auth-pages";

export const metadata: Metadata = pageMetadata("login");

export default function Page() {
  return <LoginPageContent />;
}
