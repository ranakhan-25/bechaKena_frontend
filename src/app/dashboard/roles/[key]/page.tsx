import { DashboardDetails } from "@/components/dashboard/dashboard-details";

export default async function AdminRoleDetailsPage({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;
  return <DashboardDetails section="roles" id={key} />;
}
