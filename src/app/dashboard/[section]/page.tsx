import { DashboardSection } from "@/components/dashboard/dashboard-section";

export default async function DashboardSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  return <DashboardSection section={section} />;
}
