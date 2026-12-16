"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { FollowButton } from "@/components/shop/follow-button";
import { followService } from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";

/** ফলো করা ব্যবসা list (search/pagination, mobile compact). */
export function FollowedBusinessesPage() {
  const { t, formatNumber } = useLanguage();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const { data, isLoading } = useQuery({
    queryKey: ["followed-businesses", user?.id, page, perPage, search],
    queryFn: () => followService.mine({ page, perPage, search: search || undefined }),
    enabled: Boolean(user), retry: false,
  });
  const { data: followers } = useQuery({
    queryKey: ["my-followers", user?.id],
    queryFn: followService.myFollowers,
    enabled: Boolean(user) && user?.role === "SHOPKEEPER", retry: false,
  });
  if (!user)
    return (
      <div className="mx-auto w-full max-w-3xl px-3 py-10 text-center">
        <p className="text-sm text-stone-600">{t.compareBuy.loginToFollow}</p>
        <Link href={`/login?next=${encodeURIComponent(routes.followedBusinesses)}`}
          className="mt-4 inline-block rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-bold text-white">
          {t.common.login}
        </Link>
      </div>
    );
  const items = data?.items ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / perPage));
  return (
    <div className="mx-auto w-full max-w-5xl px-3 py-4 sm:px-4 sm:py-6">
      <h1 className="text-xl font-extrabold text-stone-900 sm:text-2xl">★ {t.compareBuy.followedBusinesses}</h1>
      {followers && followers.items.length > 0 ? (
        <div className="mt-3 rounded-lg border border-amber-200 bg-gradient-to-r from-amber-50 to-white p-3 text-sm">
          <p className="font-bold text-amber-900">
            {t.compareBuy.followers}: {formatNumber(followers.totalFollowers)}
          </p>
          <p className="mt-0.5 text-xs text-stone-600">
            {followers.items.map((i) => `${i.name}: ${formatNumber(i.followerCount)}`).join(" · ")}
          </p>
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input value={search} placeholder={t.compareBuy.searchBusiness}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
        <label className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-stone-600">
          <span className="whitespace-nowrap">{t.compareBuy.perPage}</span>
          <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
            className="rounded-lg border border-stone-200 bg-white px-2 py-2 text-sm">
            {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{formatNumber(n)}</option>)}
          </select>
        </label>
      </div>
      {isLoading ? (
        <p className="py-10 text-center text-sm text-stone-500">{t.common.loading}</p>
      ) : items.length === 0 ? (
        <p className="py-10 text-center text-sm text-stone-500">{t.compareBuy.noFollowed}</p>
      ) : (
        <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {items.map((b) => (
            <li key={b.id} className="rounded-lg border border-stone-200 bg-white p-3 shadow-sm transition hover:bg-amber-50/60">
              <Link href={routes.businessDetails(b.id)} className="flex items-center gap-3">
                {b.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                ) : (
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 text-xl text-white">★</span>
                )}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-stone-900">{b.name}</span>
                  <span className="block truncate text-xs text-stone-500">
                    {b.location ?? ""} · ★ {formatNumber(b.followerCount)} {t.compareBuy.followers}
                  </span>
                </span>
              </Link>
              <div className="mt-2.5">
                <FollowButton businessId={b.id} initialCount={b.followerCount} />
              </div>
            </li>
          ))}
        </ul>
      )}
      {totalPages > 1 ? (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}
            className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">‹</button>
          <span>{formatNumber(page)} / {formatNumber(totalPages)}</span>
          <button type="button" disabled={page >= totalPages} onClick={() => setPage(page + 1)}
            className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">›</button>
        </div>
      ) : null}
    </div>
  );
}
