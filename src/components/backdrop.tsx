import type { ReactNode } from "react";
import { Clock } from "./clock";
import { Sleigh } from "./sleigh";

/** What the classic and 3D views share: the sky, Santa flying by and the clock. */
export function Backdrop({
  className,
  sleighRise,
  children,
}: {
  /** Decides when the view shows. */
  className: string;
  /** See `rise` of the sleigh. */
  sleighRise: number;
  children: ReactNode;
}) {
  return (
    <div
      className={`relative isolate flex-1 items-center justify-center bg-white p-4 ${className}`}
    >
      {/* Gradients can't transition, so the night sky fades in over the white page. */}
      <div
        className="absolute inset-0 -z-10 bg-linear-to-b from-[#040609] to-[#0e1622] opacity-0 transition-opacity duration-700 ease-in-out dark:opacity-100"
        aria-hidden="true"
      />
      <Sleigh rise={sleighRise} />
      {children}
      {/* Lets drags through to the 3D tree. */}
      <Clock className="pointer-events-none fixed bottom-4 left-4 font-mono text-sm text-slate-800 tabular-nums transition-colors duration-700 dark:text-white/80" />
    </div>
  );
}
