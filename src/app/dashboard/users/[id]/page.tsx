import { DashboardDetails } from "@/components/dashboard/dashboard-details";

export default async function AdminUserDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DashboardDetails section="users" id={id} />;
}
