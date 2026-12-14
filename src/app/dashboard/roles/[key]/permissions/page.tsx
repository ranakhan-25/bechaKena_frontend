import { RolePermissionsPage } from "@/components/admin/permission-pages";

/** Per-role permission page (own route, never a modal). */
export default async function Page({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  return <RolePermissionsPage roleKey={key} />;
}
