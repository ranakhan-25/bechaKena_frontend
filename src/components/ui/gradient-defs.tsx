/**
 * Shared brand gradient for navbar icons (user rule, 2026-12-13:
 * icons — especially the notification bell — use gradient colour).
 * Render inside an <svg> and reference it with stroke={`url(#${id})`}.
 * Colours match the site design: emerald -> teal -> amber.
 */
export function GradientDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#047857" />
        <stop offset="55%" stopColor="#0d9488" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
    </defs>
  );
}
