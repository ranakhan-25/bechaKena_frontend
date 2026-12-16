"use client";

import { useQuery } from "@tanstack/react-query";

import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { Select } from "@/components/ui/select";
import { publicRolesService } from "@/lib/api/project-api";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Shared ক্রেতা / ব্যবসায়ী / কর্মচারী (customer / business owner /
 * employee) select — the one role option list for registration AND
 * login (user rules, 2026-12-13: a select, never cards; ADMIN is
 * never offered; starts UNSELECTED with a placeholder so the user
 * explicitly picks a role before submitting or using Google).
 * With `includeDynamicRoles` (login-family pages only) admin-created
 * dynamic roles from GET /roles are added after the built-ins, so a
 * dynamic-role account created by admin can log in; registration
 * stays built-in only. The chosen role is UX/routing only: the
 * backend verifies the account's real role server-side.
 */
export function RoleSelect({
  id,
  label,
  value,
  onChange,
  error,
  className,
  includeDynamicRoles = false,
}: {
  id: string;
  label: string;
  /** "" = not selected yet (placeholder showing). */
  value: string;
  onChange: (role: string) => void;
  error?: string;
  className?: string;
  includeDynamicRoles?: boolean;
}) {
  const { language, t } = useLanguage();
  const query = useQuery({
    queryKey: ["public-roles"],
    queryFn: publicRolesService.list,
    enabled: includeDynamicRoles,
    retry: false,
    staleTime: 60_000,
  });
  const dynamicRoles = (query.data?.items ?? []).filter((role) => !role.isBuiltIn);
  return (
    <FormField id={id} label={label} error={error}>
      <Select
        id={id}
        className={`${className ?? "py-2"}${error ? " border-red-500 ring-2 ring-red-100" : ""}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        {...fieldErrorProps(id, error)}
      >
        <option value="" disabled>
          {t.authForm.selectRole}
        </option>
        <option value={ROLES.CUSTOMER}>{t.authForm.customer}</option>
        <option value={ROLES.SHOPKEEPER}>{t.authForm.businessOwner}</option>
        <option value={ROLES.EMPLOYEE}>{t.authForm.employee}</option>
        {dynamicRoles.map((role) => (
          <option key={role.key} value={role.key}>
            {language === "en" ? role.nameEn : role.nameBn}
          </option>
        ))}
      </Select>
    </FormField>
  );
}
