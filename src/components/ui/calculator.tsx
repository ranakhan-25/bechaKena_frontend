"use client";

import { useCallback, useEffect, useState } from "react";

import { useLanguage, localizeNumber } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Shared calculator (user rule, 2026-12-16) for বিক্রি and later
 * খরচ/বাকি pages. Safe arithmetic — no eval(): the expression is
 * tokenised and evaluated with operator precedence by hand.
 * Floating panel, keyboard support, history, copy result.
 */
function evaluate(expr: string): number | null {
  const tokens = expr.match(/(\d+\.?\d*|[+\-×÷%])/g);
  if (!tokens || tokens.join("") !== expr.replace(/\s/g, "")) return null;
  const values: number[] = [];
  const ops: string[] = [];
  let expectValue = true;
  for (const token of tokens) {
    if (/^\d/.test(token)) {
      if (!expectValue) return null;
      values.push(parseFloat(token));
      expectValue = false;
    } else if (token === "%") {
      if (expectValue || values.length === 0) return null;
      values[values.length - 1] /= 100;
    } else {
      if (expectValue) {
        if (token === "-") { values.push(0); ops.push("-"); continue; }
        return null;
      }
      ops.push(token);
      expectValue = true;
    }
  }
  if (expectValue || values.length !== ops.length + 1) return null;
  // × ÷ first
  for (let i = 0; i < ops.length; i++) {
    if (ops[i] === "×" || ops[i] === "÷") {
      if (ops[i] === "÷" && values[i + 1] === 0) return null;
      values[i] = ops[i] === "×" ? values[i] * values[i + 1] : values[i] / values[i + 1];
      values.splice(i + 1, 1); ops.splice(i, 1); i--;
    }
  }
  let result = values[0];
  ops.forEach((op, i) => { result = op === "+" ? result + values[i + 1] : result - values[i + 1]; });
  return Math.round(result * 1e10) / 1e10;
}

export function Calculator() {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [expr, setExpr] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const display = (value: string) =>
    value.replace(/\d/g, (d) => localizeNumber(Number(d), language));

  const press = useCallback((key: string) => {
    setCopied(false);
    if (key === "C") setExpr("");
    else if (key === "⌫") setExpr((e) => e.slice(0, -1));
    else if (key === "=") {
      setExpr((e) => {
        const result = evaluate(e);
        if (result === null) return e;
        setHistory((h) => [`${e} = ${result}`, ...h].slice(0, 5));
        return String(result);
      });
    } else if (key === "+/-") {
      setExpr((e) => (e.startsWith("-") ? e.slice(1) : `-${e}`));
    } else setExpr((e) => (e.length < 40 ? e + key : e));
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      const map: Record<string, string> = {
        Enter: "=", "=": "=", Escape: "C", Backspace: "⌫",
        "*": "×", x: "×", "/": "÷", "+": "+", "-": "-", "%": "%", ".": ".",
      };
      if (/^\d$/.test(event.key)) press(event.key);
      else if (map[event.key]) { event.preventDefault(); press(map[event.key]); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, press]);

  const keys = ["C", "+/-", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "-", "1", "2", "3", "+", "0", ".", "⌫", "="];
  return (
    <>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="rounded-lg bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 px-4 py-2 text-sm font-bold text-white shadow transition hover:-translate-y-0.5 hover:shadow-lg active:scale-95">
        🧮 {language === "bn" ? "ক্যালকুলেটর" : "Calculator"}
      </button>
      {open ? (
        <div className="fixed bottom-3 right-3 z-50 w-64 rounded-lg border border-amber-200 bg-white p-3 shadow-2xl sm:bottom-6 sm:right-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-stone-800">🧮 {language === "bn" ? "ক্যালকুলেটর" : "Calculator"}</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close"
              className="rounded-lg px-2 py-0.5 font-bold text-stone-500 hover:bg-stone-100">✕</button>
          </div>
          <div className="mt-2 min-h-11 break-all rounded-lg bg-gradient-to-r from-amber-50 to-rose-50 px-3 py-2 text-right text-xl font-extrabold text-stone-900">
            {expr ? display(expr) : display("0")}
          </div>
          {history.length ? (
            <ul className="mt-1 space-y-0.5 text-right text-[11px] text-stone-500">
              {history.map((line, i) => <li key={i}>{display(line)}</li>)}
            </ul>
          ) : null}
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {keys.map((key) => (
              <button key={key} type="button" onClick={() => press(key)}
                className={cn("rounded-lg py-2 text-base font-bold transition active:scale-95",
                  key === "=" ? "bg-gradient-to-r from-emerald-700 to-teal-600 text-white"
                  : "÷×-+%".includes(key) ? "bg-amber-100 text-amber-900 hover:bg-amber-200"
                  : key === "C" ? "bg-rose-100 text-rose-700 hover:bg-rose-200"
                  : "bg-stone-100 text-stone-800 hover:bg-stone-200")}>
                {display(key)}
              </button>
            ))}
          </div>
          <button type="button"
            onClick={() => { void navigator.clipboard?.writeText(expr); setCopied(true); }}
            className="mt-2 w-full rounded-lg border border-teal-200 bg-teal-50 py-1.5 text-sm font-bold text-teal-800 transition hover:bg-teal-100">
            {copied ? "✓" : language === "bn" ? "Result copy করুন" : "Copy result"}
          </button>
        </div>
      ) : null}
    </>
  );
}
