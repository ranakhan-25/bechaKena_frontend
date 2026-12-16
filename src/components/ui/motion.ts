/**
 * Shared motion timing for mobile menus (user rule, 2026-12-13: menu
 * open/close must work smoothly). One timing family everywhere so the
 * navbar hamburger menu and the dashboard sidebar drawer feel the
 * same: 300ms, gentle ease-out curve, transform/opacity only.
 * Honours prefers-reduced-motion by removing the transition.
 *
 * Pair with a transition-property utility, e.g.
 * `transition-[transform,opacity,visibility] ${menuMotionClass}`.
 * Keeping `visibility` in the transition lets a closing menu stay
 * visible until its exit animation finishes, then hide — so menus
 * stay mounted and animate BOTH opening and closing.
 */
export const menuMotionClass =
  "duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
