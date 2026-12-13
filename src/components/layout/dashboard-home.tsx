"use client";

import { PageHeader } from "@/components/ui/page-header";
import { useLanguage } from "@/lib/i18n/language-context";

export type DashboardKind = "customer" | "businessOwner" | "admin";

/** Bilingual dashboard home heading for each role shell. */
export function DashboardHome({ kind }: { kind: DashboardKind }) {
  const { t } = useLanguage();
  const copy = {
    customer: {
      title: t.dashboards.customerTitle,
      description: t.dashboards.customerDescription,
    },
    businessOwner: {
      title: t.dashboards.businessOwnerTitle,
      description: t.dashboards.businessOwnerDescription,
    },
    admin: {
      title: t.dashboards.adminTitle,
      description: t.dashboards.adminDescription,
    },
  }[kind];
  return <PageHeader title={copy.title} description={copy.description} />;
}
