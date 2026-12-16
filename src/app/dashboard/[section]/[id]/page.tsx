import { DashboardDetails } from "@/components/dashboard/dashboard-details";

/** Dashboard details route (user rule, 2026-12-16): details open
 *  on their own page, never in a modal. Private: dashboard layout
 *  metadata is noindex. */
export default async function DashboardDetailsPage({
  params,
}: {
  params: Promise<{ section: string; id: string }>;
}) {
  const { section, id } = await params;
  return <DashboardDetails section={section} id={id} />;
}
