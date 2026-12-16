"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { EmployeeJoinRequests } from "@/components/dashboard/employee-join-requests";
import { CentreModal } from "@/components/ui/centre-modal";
import { employeeService } from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { permissionCatalog } from "@/lib/config/permissions";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * কর্মচারী page (user rules, 2026-12-16): summary, list default
 * 5/page, row click opens the employee details ROUTE
 * (/dashboard/employees/[id]), join requests below. The
 * "+ নতুন কর্মচারী যোগ করুন" button is ALWAYS visible (top-right
 * desktop, compact mobile): with employee.add permission (or
 * admin) it opens the add form in a centre modal; without it, a
 * centre modal explains in simple Bangla that admin must grant
 * the access — the button is never hidden.
 */
const EMPLOYEE_PERMISSION_KEYS = [
  "sale.create", "sale.view", "order.view", "order.confirm", "order.pack",
  "order.delivery", "stock.view", "stock.in", "stock.out", "expense.create",
  "expense.view", "baki.view", "baki.create", "baki.collect", "product.view",
];

export function EmployeesSection() {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const router = useRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [noAccess, setNoAccess] = useState(false);
  const { user } = useAuth();
  const canAdd = user?.role === "ADMIN" || (user?.permissions ?? []).includes("employee.add");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "", phone: "", email: "", password: "", designation: "",
    salary: "", joinedAt: new Date().toISOString().slice(0, 10),
  });
  const [image, setImage] = useState<File | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const createEmployee = useMutation({
    mutationFn: () => employeeService.create({
      name: form.name, phone: form.phone, email: form.email, password: form.password,
      designation: form.designation || undefined,
      salary: form.salary ? Number(form.salary) : undefined,
      joinedAt: form.joinedAt || undefined,
      permissions, image,
    }),
    onSuccess: () => {
      setShowForm(false);
      setNotice(c.saved);
      setForm({ name: "", phone: "", email: "", password: "", designation: "",
        salary: "", joinedAt: new Date().toISOString().slice(0, 10) });
      setImage(null);
      setPermissions([]);
      void queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
    onError: (error) => setNotice(error instanceof Error ? error.message : c.noAddEmployeeAccess),
  });

  const query = useQuery({
    queryKey: ["employees", page, perPage, search, status],
    queryFn: () => employeeService.list({ page, perPage, search, status }),
    retry: false,
  });
  const inputClass = "w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm outline-none focus:border-emerald-600";
  const fmtDate = (value: string) =>
    new Date(value).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB");
  const permissionLabel = (key: string) =>
    permissionCatalog.find((p) => p.key === key)?.label[language] ?? key;

  return (
    <div className="space-y-4">
      <div className="flex">
        <button
          type="button"
          onClick={() => (canAdd ? setShowForm(true) : setNoAccess(true))}
          className="ml-auto rounded-lg bg-gradient-to-r from-sky-700 via-teal-600 to-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow transition hover:-translate-y-0.5 hover:shadow-lg active:scale-95 sm:px-5 sm:text-base"
        >
          + {c.addEmployee}
        </button>
      </div>

      {query.data?.summary ? (
        <div className="grid grid-cols-3 gap-2">
          {[[c.totalEmployees, query.data.summary.total, "bg-sky-50 text-sky-800"],
            [c.activeEmployees, query.data.summary.active, "bg-emerald-50 text-emerald-800"],
            [c.pendingRequests, query.data.summary.pendingRequests, "bg-amber-50 text-amber-800"]]
            .map(([label, value, cls]) => (
              <span key={label as string} className={cn("rounded-lg px-2 py-3 text-center sm:px-3", cls as string)}>
                <span className="block text-[11px] font-bold sm:text-xs">{label as string}</span>
                <span className="block text-lg font-extrabold sm:text-xl">{formatNumber(value as number)}</span>
              </span>
            ))}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder={c.searchEmployee} className={cn(inputClass, "min-w-40 flex-1")} />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className={cn(inputClass, "w-auto")}>
          <option value="">{c.allStatus}</option>
          <option value="active">{c.activeEmployees}</option>
          <option value="pending">pending</option>
          <option value="rejected">rejected</option>
        </select>
        <label className="flex shrink-0 items-center gap-1 whitespace-nowrap text-sm text-stone-600">
          {c.perPage}
          <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
            className={cn(inputClass, "w-auto")}>
            {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{formatNumber(n)}</option>)}
          </select>
        </label>
      </div>

      {query.isLoading ? (
        <p className="py-10 text-center text-stone-600">{t.common.loading}</p>
      ) : (query.data?.items.length ?? 0) === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-sky-200 bg-sky-50/50 px-4 py-10 text-center font-semibold text-stone-700">
          {c.noEmployees}
        </p>
      ) : (
        <ul className="space-y-2">
          {query.data?.items.map((employee) => (
            <li key={employee.id} tabIndex={0} role="button"
              onClick={() => router.push(routes.dashboardDetails("employees", employee.id))}
              onKeyDown={(e) => {
                if (e.key === "Enter")
                  router.push(routes.dashboardDetails("employees", employee.id));
              }}
              className="flex cursor-pointer flex-wrap items-center gap-3 rounded-lg border border-sky-900/10 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-sky-50/70 hover:shadow-md active:scale-[0.99]">
              {employee.imageUrl ? (
                <Image src={employee.imageUrl} alt="" width={44} height={44} unoptimized
                  className="h-11 w-11 rounded-lg object-cover" />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-teal-500 text-lg font-extrabold text-white">
                  {employee.name.charAt(0)}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-stone-900">{employee.name}</span>
                <span className="block truncate text-xs text-stone-600">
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
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">‹</button>
          <span>{formatNumber(page)} / {formatNumber(Math.max(1, Math.ceil((query.data?.total ?? 0) / perPage)))}</span>
          <button type="button" disabled={page * perPage >= (query.data?.total ?? 0)}
            onClick={() => setPage(page + 1)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">›</button>
        </div>
      ) : null}

      <EmployeeJoinRequests />

      {showForm && canAdd ? (
        <CentreModal open kind="info" title={c.addEmployee} message=""
          onClose={() => setShowForm(false)} actions={[]}>
          <div className="mt-2 grid max-h-[70dvh] gap-2 overflow-y-auto pr-1 text-left sm:grid-cols-2">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={c.employeeName} className={inputClass} />
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder={c.employeePhone} className={inputClass} />
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder={c.employeeEmail} className={inputClass} />
            <input type="password" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={c.password} className={inputClass} />
            <input value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              placeholder={c.designation} className={inputClass} />
            <input type="number" min={0} value={form.salary}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
              placeholder={c.salary} className={inputClass} />
            <label className="text-xs font-semibold text-stone-600">
              {c.joinedAt}
              <input type="date" value={form.joinedAt}
                onChange={(e) => setForm({ ...form, joinedAt: e.target.value })}
                className={inputClass} />
            </label>
            <label className="text-xs font-semibold text-stone-600">
              {c.employeePhoto}
              <input type="file" accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setImage(e.target.files?.[0] ?? null)}
                className={cn(inputClass, "py-1.5")} />
            </label>
            <fieldset className="rounded-lg border border-stone-200 bg-stone-50 p-2.5 sm:col-span-2">
              <legend className="px-1 text-xs font-bold text-stone-700">{c.permissionsLabel}</legend>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {EMPLOYEE_PERMISSION_KEYS.map((key) => (
                  <label key={key}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs font-semibold text-stone-800 has-checked:border-emerald-400 has-checked:bg-emerald-50 sm:text-sm">
                    <input type="checkbox" checked={permissions.includes(key)}
                      onChange={() => setPermissions(
                        permissions.includes(key)
                          ? permissions.filter((p) => p !== key)
                          : [...permissions, key])}
                      className="h-4 w-4 shrink-0 accent-emerald-700" />
                    <span className="min-w-0 break-words">{permissionLabel(key)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button type="button"
              disabled={createEmployee.isPending || !form.name || !form.phone || !form.email || !form.password}
              onClick={() => createEmployee.mutate()}
              className="rounded-lg bg-gradient-to-r from-sky-700 via-teal-600 to-emerald-600 px-6 py-2.5 font-bold text-white shadow transition hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 sm:col-span-2">
              + {c.addEmployee}
            </button>
          </div>
        </CentreModal>
      ) : null}

      {noAccess ? (
        <CentreModal open kind="error" title={c.addEmployee}
          message={c.noAddEmployeeAccess}
          onClose={() => setNoAccess(false)}
          actions={[{
            label: t.createForms.modalOk, primary: true,
            onClick: () => setNoAccess(false),
          }]} />
      ) : null}

      {notice ? (
        <CentreModal open kind="info" title={c.addEmployee} message={notice}
          onClose={() => setNotice(null)}
          actions={[{
            label: t.createForms.modalOk, primary: true,
            onClick: () => setNotice(null),
          }]} />
      ) : null}
    </div>
  );
}
