"use client";

import { usePreference } from "@/lib/use-preference";
import { Screen } from "./screen";
import "./theme.css";

/** Black screen from the first paint; the picture is then drawn line by line. */
export function RetroView() {
  const [view] = usePreference("view");

  return (
    <div
      role="img"
      aria-label="아스키 문자로 그린 크리스마스 트리"
      className="fixed inset-0 hidden overflow-hidden bg-(--term-bg) p-2 retro:block"
    >
      {view === "retro" && <Screen />}
      <div className="pointer-events-none absolute inset-0 dark:bg-[repeating-linear-gradient(to_bottom,transparent_0_2px,rgb(0_0_0/0.3)_2px_3px)]" />
    </div>
  );
}
