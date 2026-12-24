"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { usePreference } from "@/lib/use-preference";
import type { TreeScene } from "./scene";

// For devices without WebGL. Also loaded only when it is needed.
const FlatTree = dynamic(() =>
  import("../classic/christmas-tree").then((module) => module.ChristmasTree),
);

// Three.js comes with the scene, so the page itself stays small.
const loadScene = () => import("./scene");

/**
 * Fetches the 3D code once the page has loaded and the browser has nothing to do, so
 * that the view opens at once. Not for visitors who asked their browser to save data.
 */
function usePreloadedScene() {
  useEffect(() => {
    const { connection } = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (connection?.saveData) return;

    let cancel = () => {};
    const preload = () => {
      // If this fails, opening the view tries again and deals with it.
      const load = () => void loadScene().catch(() => {});
      if ("requestIdleCallback" in window) {
        const id = requestIdleCallback(load, { timeout: 5000 });
        cancel = () => cancelIdleCallback(id);
      } else {
        const id = setTimeout(load, 2000); // older versions of Safari
        cancel = () => clearTimeout(id);
      }
    };
    if (document.readyState === "complete") preload();
    else window.addEventListener("load", preload, { once: true });
    return () => {
      window.removeEventListener("load", preload);
      cancel();
    };
  }, []);
}

function Stage() {
  const [theme] = usePreference("theme");
  const [snow] = usePreference("snow");
  const container = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<TreeScene | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let created: TreeScene | null = null;
    let cancelled = false;
    loadScene()
      .then(({ createTreeScene }) => {
        if (cancelled) return;
        created = createTreeScene(container.current!);
        setScene(created);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      created?.dispose();
    };
  }, []);

  useEffect(() => scene?.setDark(theme === "dark"), [scene, theme]);
  useEffect(() => scene?.setSnow(snow === "on"), [scene, snow]);

  if (failed) {
    return (
      <FlatTree className="h-auto max-h-[calc(100dvh-2rem)] w-full max-w-2xl" />
    );
  }

  return (
    <>
      {!scene && (
        <p className="text-slate-500 dark:text-white/60">3D 트리 불러오는 중…</p>
      )}
      <div
        ref={container}
        role="img"
        aria-label="돌려 볼 수 있는 3D 크리스마스 트리"
        className={`absolute inset-0 cursor-grab overflow-hidden transition-opacity duration-700 active:cursor-grabbing ${
          scene ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  );
}

/** Exists only while the 3D view is open: leaving it frees the graphics memory. */
export function TreeStage() {
  usePreloadedScene();
  const [view] = usePreference("view");
  return view === "3d" && <Stage />;
}
