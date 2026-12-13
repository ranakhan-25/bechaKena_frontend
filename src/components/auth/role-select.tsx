"use client";

import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { Select } from "@/components/ui/select";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";
import type { RegisterableRole } from "@/types/auth";

/**
 * Shared ক্রেতা / ব্যবসায়ী / কর্মচারী (customer / business owner /
 * employee) select — the one role option list for registration AND
 * login (user rules, 2026-12-13: a select, never cards; only these
 * three roles, ADMIN is never offered;
 * starts UNSELECTED with a placeholder so the user explicitly picks a
 * role before submitting or using Google sign-in).
 * The chosen role is UX/routing only: the backend must verify the
 * account's real role server-side and never trust this client value
 * for authorization.
 */
export function RoleSelect({
  id,
  label,
  value,
  onChange,
  error,
  className,
}: {
  id: string;
  label: string;
  /** "" = not selected yet (placeholder showing). */
  value: RegisterableRole | "";
  onChange: (role: RegisterableRole) => void;
  error?: string;
  className?: string;
}) {
  const { t } = useLanguage();
  return (
    <FormField id={id} label={label} error={error}>
      <Select
        id={id}
        className={`${className ?? "py-2"}${error ? " border-red-500 ring-2 ring-red-100" : ""}`}
        value={value}
        onChange={(event) => onChange(event.target.value as RegisterableRole)}
        {...fieldErrorProps(id, error)}
      >
        <option value="" disabled>
          {t.authForm.selectRole}
        </option>
        <option value={ROLES.CUSTOMER}>{t.authForm.customer}</option>
        <option value={ROLES.SHOPKEEPER}>{t.authForm.businessOwner}</option>
        <option value={ROLES.EMPLOYEE}>{t.authForm.employee}</option>
      </Select>
    </FormField>
  );
}
