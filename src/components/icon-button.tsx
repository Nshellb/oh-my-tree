import type { ReactNode } from "react";

export const iconClass = "size-6 retro:hidden";

export const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/** Round button of the toolbar. The retro view shows `text` instead of the icon. */
export function IconButton({
  title,
  label = title,
  pressed,
  text,
  onClick,
  className = "",
  children,
}: {
  title: string;
  /** For screen readers, when it should say more than the title. */
  label?: string;
  pressed?: boolean;
  text: string;
  onClick: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      title={title}
      onClick={onClick}
      className={`relative flex size-11 cursor-pointer items-center justify-center rounded-full border border-slate-900/25 bg-white/60 text-slate-800 transition-[color,background-color,border-color,opacity] duration-500 hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current dark:border-white/40 dark:bg-white/20 dark:text-white dark:hover:bg-white/30 retro:h-9 retro:w-auto retro:rounded-none retro:border-current retro:bg-(--term-bg) retro:px-2 retro:font-mono retro:text-xs retro:text-(--term-green) retro:transition-none retro:hover:bg-(--term-green) retro:hover:text-(--term-bg) ${className}`}
    >
      {children}
      <span className="hidden retro:inline" aria-hidden="true">
        {text}
      </span>
    </button>
  );
}
