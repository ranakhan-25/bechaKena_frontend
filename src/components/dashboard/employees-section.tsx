"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { CentreModal } from "@/components/ui/centre-modal";
import { EmployeeJoinRequests } from "@/components/dashboard/employee-join-requests";
import { employeeService } from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * কর্মচারী page (user rule, 2026-12-16): summary, list default
 * 5/page, designation, details + sales/profit performance,
 * join requests approve/reject below.
 */
export function EmployeesSection() {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [designation, setDesignation] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const { user } = useAuth();
  const canAdd = user?.role === "ADMIN" || (user?.permissions ?? []).includes("employee.add");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "", designation: "", salary: "" });
  const createEmployee = useMutation({
    mutationFn: () => employeeService.create({
      name: form.name, phone: form.phone, email: form.email, password: form.password,
      designation: form.designation || undefined,
      salary: form.salary ? Number(form.salary) : undefined,
    }),
    onSuccess: () => {
      setShowForm(false); setNotice(c.saved);
      void queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
    onError: (error) => setNotice(error instanceof Error ? error.message : c.noAddEmployeeAccess),
  });

  const query = useQuery({
    queryKey: ["employees", page, perPage, search, status],
    queryFn: () => employeeService.list({ page, perPage, search, status }),
    retry: false,
  });
  const perfQuery = useQuery({
    queryKey: ["employee-performance", selectedId],
    queryFn: () => employeeService.performance(selectedId as string),
    enabled: Boolean(selectedId), retry: false,
  });
  const saveDesignation = useMutation({
    mutationFn: () => employeeService.setDesignation(selectedId as string, designation),
    onSuccess: () => {
      setNotice(c.saved);
      void queryClient.invalidateQueries({ queryKey: ["employees"] });
      void queryClient.invalidateQueries({ queryKey: ["employee-performance"] });
    },
    onError: (error) => setNotice(error instanceof Error ? error.message : c.saved),
  });
  const perf = perfQuery.data;
  const inputClass = "w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm";
  const fmtDate = (value: string) =>
    new Date(value).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB");

  return (
    <div className="space-y-4">
      <div className="flex">
        {canAdd ? (
          <button type="button" onClick={() => setShowForm(!showForm)}
            className="ml-auto rounded-lg bg-gradient-to-r from-sky-700 via-teal-600 to-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow transition hover:-translate-y-0.5 hover:shadow-lg active:scale-95 sm:text-base">
            + {c.addEmployee}
          </button>
        ) : (
          <p className="ml-auto text-xs font-semibold text-stone-500">{c.noAddEmployeeAccess}</p>
        )}
      </div>
      {showForm && canAdd ? (
        <section className="grid gap-2 rounded-lg border border-sky-100 bg-sky-50/60 p-3 sm:grid-cols-3 sm:p-4">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={c.buyerLabel} className={inputClass} />
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder={c.buyerPhone} className={inputClass} />
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className={inputClass} />
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={c.password} className={inputClass} />
          <input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder={c.designation} className={inputClass} />
          <input type="number" min={0} value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} placeholder={c.salary} className={inputClass} />
          <button type="button" disabled={createEmployee.isPending || !form.name || !form.phone || !form.email || !form.password}
            onClick={() => createEmployee.mutate()}
            className="rounded-lg bg-gradient-to-r from-sky-700 via-teal-600 to-emerald-600 px-6 py-2.5 font-bold text-white shadow transition hover:-translate-y-0.5 disabled:opacity-50 sm:col-span-3">
            + {c.addEmployee}
          </button>
        </section>
      ) : null}
      {query.data?.summary ? (
        <div className="grid grid-cols-3 gap-2">
          {[[c.totalEmployees, query.data.summary.total, "bg-sky-50 text-sky-800"],
            [c.activeEmployees, query.data.summary.active, "bg-emerald-50 text-emerald-800"],
            [c.pendingRequests, query.data.summary.pendingRequests, "bg-amber-50 text-amber-800"]].map(([label, value, cls]) => (
            <span key={label as string} className={cn("rounded-lg px-3 py-3 text-center", cls as string)}>
              <span className="block text-xs font-bold">{label as string}</span>
              <span className="block text-xl font-extrabold">{formatNumber(value as number)}</span>
            </span>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder={c.searchOrder} className={cn(inputClass, "min-w-40 flex-1")} />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={cn(inputClass, "w-auto")}>
          <option value="">{c.allStatus}</option>
          <option value="active">{c.activeEmployees}</option>
          <option value="pending">pending</option>
          <option value="rejected">rejected</option>
        </select>
        <label className="flex items-center gap-1 text-sm text-stone-600">{c.perPage}
          <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }} className={cn(inputClass, "w-auto")}>
            {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{formatNumber(n)}</option>)}
          </select>
        </label>
      </div>

      {query.isLoading ? <p className="py-10 text-center text-stone-600">{t.common.loading}</p>
      : (query.data?.items.length ?? 0) === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-sky-200 bg-sky-50/50 px-4 py-10 text-center font-semibold text-stone-700">{c.noEmployees}</p>
      ) : (
        <ul className="space-y-2">
          {query.data?.items.map((employee) => (
            <li key={employee.id} tabIndex={0} role="button" onClick={() => setSelectedId(employee.id)}
              onKeyDown={(e) => { if (e.key === "Enter") setSelectedId(employee.id); }}
              className="flex cursor-pointer flex-wrap items-center gap-3 rounded-lg border border-sky-900/10 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-sky-50/70 hover:shadow-md active:scale-[0.99]">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-teal-500 text-lg font-extrabold text-white">
                {employee.name.charAt(0)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-stone-900">{employee.name}</span>
                <span className="block text-xs text-stone-600">
                  {employee.phone}
                  {employee.designation ? ` · ${c.designation}: ${employee.designation}` : ""}
                  {" · "}{c.joinedAt}: {fmtDate(employee.joinedAt)}
                </span>
              </span>
              <span className={cn("rounded-lg px-2 py-0.5 text-xs font-bold",
                employee.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800")}>
                {employee.status}
              </span>
            </li>
          ))}
        </ul>
      )}

      {(query.data?.total ?? 0) > 0 ? (
        <div className="flex items-center justify-center gap-2 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">‹</button>
          <span>{formatNumber(page)} / {formatNumber(Math.max(1, Math.ceil((query.data?.total ?? 0) / perPage)))}</span>
          <button type="button" disabled={page * perPage >= (query.data?.total ?? 0)} onClick={() => setPage(page + 1)} className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">›</button>
        </div>
      ) : null}

      {selectedId && perf ? (
        <section className="rounded-lg border border-sky-100 bg-sky-50/50 p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-extrabold text-stone-900">{perf.name}</h3>
            <span className="text-sm text-stone-600">
              {perf.phone} · {perf.email} · {c.joinedAt}: {fmtDate(perf.joinedAt)}
            </span>
            <button type="button" onClick={() => setSelectedId(null)}
              className="ml-auto rounded-lg border border-stone-300 bg-white px-2 py-1 text-sm font-bold">✕</button>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <input value={designation} onChange={(e) => setDesignation(e.target.value)}
              placeholder={perf.designation ?? c.designation} className={inputClass} />
            <button type="button" disabled={saveDesignation.isPending || !designation}
              onClick={() => saveDesignation.mutate()}
              className="rounded-lg bg-gradient-to-r from-sky-700 to-teal-600 px-4 py-2 text-sm font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-50">
              {c.designation} {c.save}
            </button>
          </div>
          {perf.permissions.length ? (
            <p className="mt-2 text-xs text-stone-600">{perf.permissions.join(", ")}</p>
          ) : null}
          <h4 className="mt-4 text-sm font-extrabold text-stone-800">{c.performance}</h4>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[[c.today, perf.performance.today], [c.thisMonth, perf.performance.month],
              [c.thisYear, perf.performance.year]].map(([label, value]) => {
              const v = value as { salesAmount: number; productsSold: number; profit: number | null };
              return (
                <span key={label as string} className="rounded-lg bg-white px-3 py-3 text-center shadow-sm">
                  <span className="block text-xs font-bold text-stone-500">{label as string}</span>
                  <span className="block text-lg font-extrabold text-sky-800">৳{formatNumber(v.salesAmount)}</span>
                  <span className="block text-[11px] font-semibold text-stone-600">
                    {formatNumber(v.productsSold)} {c.soldProducts} · {c.profit}: {v.profit === null ? "—" : `৳${formatNumber(v.profit)}`}
                  </span>
                </span>
              );
            })}
          </div>
        </section>
      ) : null}

      <EmployeeJoinRequests />

      {notice ? (
        <CentreModal open kind="info" title={c.designation} message={notice}
          onClose={() => setNotice(null)}
          actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setNotice(null) }]} />
      ) : null}
    </div>
  );
}
