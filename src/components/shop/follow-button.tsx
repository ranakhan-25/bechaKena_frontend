"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CentreModal } from "@/components/ui/centre-modal";
import { followService } from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";

/** Star follow button (user rule, 2026-12-16): business card +
 *  details; login modal when logged out; follower count. */
export function FollowButton({ businessId, initialCount }: {
  businessId: string; initialCount?: number | null;
}) {
  const { t, formatNumber } = useLanguage();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [loginOpen, setLoginOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const { data } = useQuery({
    queryKey: ["follow-status", businessId, user?.id],
    queryFn: () => followService.status(businessId),
    retry: false,
    staleTime: 15_000,
  });
  const following = data?.following ?? false;
  const count = data?.followerCount ?? initialCount ?? null;

  const toggle = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) { setLoginOpen(true); return; }
    if (busy) return;
    setBusy(true);
    try {
      await followService.toggle(businessId);
      await queryClient.invalidateQueries({ queryKey: ["follow-status", businessId] });
      await queryClient.invalidateQueries({ queryKey: ["followed-businesses"] });
    } catch { /* own business etc: server message via next status refresh */ }
    finally { setBusy(false); }
  };

  return (
    <>
      <button type="button" onClick={toggle} disabled={busy}
        className={following
          ? "inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-xs font-bold text-white shadow disabled:opacity-60 sm:text-sm"
          : "inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 transition hover:bg-amber-100 disabled:opacity-60 sm:text-sm"}>
        <span aria-hidden>{following ? "★" : "☆"}</span>
        {following ? t.compareBuy.following : t.compareBuy.follow}
        {count !== null ? (
          <span className="font-semibold opacity-80">· {formatNumber(count)}</span>
        ) : null}
      </button>
      <CentreModal open={loginOpen} title={t.compareBuy.follow}
        message={t.compareBuy.loginToFollow}
        actions={[
          { label: t.common.login, href: `/login?next=${encodeURIComponent(routes.businessDetails(businessId))}` },
          { label: t.adminManage.cancel, onClick: () => setLoginOpen(false) },
        ]}
        onClose={() => setLoginOpen(false)} />
    </>
  );
}
