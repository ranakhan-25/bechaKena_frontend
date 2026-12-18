"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { CentreModal } from "@/components/ui/centre-modal";
import { useAuth } from "@/lib/auth/auth-context";
import { authHref } from "@/lib/auth/return-path";
import { hasPermission, permissionLabel } from "@/lib/config/permissions";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Login + ব্যবসায়ী role gate for every create flow (user rules,
 * 2026-12-14): creating a ব্যবসা, a পণ্য, or sending a মার্কেট
 * request is possible ONLY when logged in as ব্যবসায়ী. The gate is
 * enforced at all three points — hero/dashboard button click,
 * direct visit to the create form URL, and form submit — never by
 * merely hiding the button. Blocked users are told in a BIG centre
 * modal (not a corner toast) with লগইন / রেজিস্ট্রেশন actions,
 * role ব্যবসায়ী preselected and a return path back to the form.
 * This is UX gating only: the backend must verify the session role
 * and ownership (seller/business UUID from the session, never a
 * client-supplied owner id) on every create/read/update — see
 * src/types/create.ts. UI hiding is not security.
 */
export type CreateKind = "product" | "business" | "market";

/** Granular permission each create action needs (user rule, 2026-12-14). */
export const createPermissionByKind: Record<CreateKind, string> = {
  product: "product.create",
  business: "business.create",
  market: "market.request",
};

export type GateBlockedReason = "loggedOut" | "wrongRole" | "noPermission";

export function useBusinessGate(kind?: CreateKind) {
  const { user, isLoading } = useAuth();
  const isBusinessOwner =
    user?.role === ROLES.SHOPKEEPER ||
    (kind === "product" && user?.role === ROLES.ADMIN);
  const requiredPermission = kind ? createPermissionByKind[kind] : undefined;
  const hasRequiredPermission =
    !requiredPermission ||
    (kind === "product" && user?.role === ROLES.ADMIN) ||
    hasPermission(user, requiredPermission);
  const blockedReason: GateBlockedReason | null = isLoading
    ? null
    : !user
      ? "loggedOut"
      : !isBusinessOwner
        ? "wrongRole"
        : !hasRequiredPermission
          ? "noPermission"
          : null;
  return {
    user,
    isLoading,
    isBusinessOwner: isBusinessOwner && hasRequiredPermission,
    blockedReason,
    requiredPermission,
  };
}

export function BusinessGateModal({
  open,
  reason,
  requiredPermission,
  nextPath,
  onClose,
}: {
  open: boolean;
  reason: GateBlockedReason;
  /** Missing permission key, named in the modal (noPermission). */
  requiredPermission?: string;
  /** Create form path to return to after ব্যবসায়ী auth. */
  nextPath: string;
  onClose: () => void;
}) {
  const { t, language } = useLanguage();
  const c = t.createForms;
  if (reason === "noPermission") {
    return (
      <CentreModal
        open={open}
        kind="error"
        title={c.modalPermissionTitle}
        message={c.permissionDenied(
          requiredPermission
            ? `${permissionLabel(requiredPermission, language)} (${requiredPermission})`
            : "",
        )}
        onClose={onClose}
        actions={[{ label: c.modalOk, primary: true, onClick: onClose }]}
      />
    );
  }
  return (
    <CentreModal
      open={open}
      kind="info"
      title={reason === "loggedOut" ? c.modalLoginTitle : c.modalWrongRoleTitle}
      message={reason === "loggedOut" ? c.loginFirst : c.wrongRoleMessage}
      onClose={onClose}
      actions={[
        {
          label: c.loginAsBusiness,
          href: authHref("login", ROLES.SHOPKEEPER, nextPath),
          primary: true,
        },
        {
          label: c.registerAsBusiness,
          href: authHref("register", ROLES.SHOPKEEPER, nextPath),
        },
      ]}
    />
  );
}

/**
 * Guard wrapper for the three create form pages themselves: a direct
 * URL visit by a logged-out or wrong-role user shows the centre
 * modal and never renders the form.
 */
export function BusinessCreateGuard({
  kind,
  nextPath,
  backHref,
  children,
}: {
  kind: CreateKind;
  nextPath: string;
  backHref: string;
  children: ReactNode;
}) {
  const { t } = useLanguage();
  const router = useRouter();
  const { isLoading, isBusinessOwner, blockedReason, requiredPermission } = useBusinessGate(kind);

  if (isLoading) {
    return <p className="py-12 text-center text-stone-500">{t.common.loading}</p>;
  }
  if (!isBusinessOwner && blockedReason) {
    return (
      <>
        <p className="py-12 text-center text-stone-500">{t.common.loading}</p>
        <BusinessGateModal
          open
          reason={blockedReason}
          requiredPermission={requiredPermission}
          nextPath={nextPath}
          onClose={() => router.push(backHref)}
        />
      </>
    );
  }
  return <>{children}</>;
}

/**
 * Hero/banner + dashboard create button (user rule, 2026-12-14):
 * clicking redirects to the create form page when logged in as
 * ব্যবসায়ী; logged-out / wrong-role clicks are blocked here with
 * the big centre modal instead of silently navigating.
 */
export function CreateEntryButton({
  kind,
  href,
  className,
  labelOverride,
}: {
  kind: CreateKind;
  href: string;
  className?: string;
  /** Admin CMS button text; gate behaviour unchanged. */
  labelOverride?: string;
}) {
  const { t } = useLanguage();
  const router = useRouter();
  const { isLoading, isBusinessOwner, blockedReason, requiredPermission } = useBusinessGate(kind);
  const [modalOpen, setModalOpen] = useState(false);
  const label =
    labelOverride ??
    (kind === "product"
      ? t.createForms.addProduct
      : kind === "business"
        ? t.createForms.createBusiness
        : t.createForms.requestMarket);

  const onClick = () => {
    if (isLoading) return;
    if (isBusinessOwner) {
      router.push(href);
      return;
    }
    setModalOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "inline-flex min-h-11 max-w-full items-center justify-center gap-1.5 sm:min-h-10 whitespace-normal rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-4 py-2 text-center text-sm font-semibold leading-snug text-white shadow-md transition duration-300 hover:scale-[1.03] hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100 sm:px-5 sm:py-2.5 sm:text-base",
          className,
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          className="h-4 w-4 shrink-0 sm:h-5 sm:w-5"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        {label}
      </button>
      {blockedReason ? (
        <BusinessGateModal
          open={modalOpen}
          reason={blockedReason}
          requiredPermission={requiredPermission}
          nextPath={href}
          onClose={() => setModalOpen(false)}
        />
      ) : null}
    </>
  );
}
