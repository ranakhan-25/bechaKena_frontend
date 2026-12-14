import { UserPermissionsPage } from "@/components/admin/permission-pages";

/** Per-user permission page (own route, never a modal). */
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { id } = await params;
  const { created } = await searchParams;
  return <UserPermissionsPage userId={id} created={created === "1"} />;
}
