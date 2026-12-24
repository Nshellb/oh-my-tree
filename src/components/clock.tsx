"use client";

import { useEffect, useState } from "react";

// How far the device clock is behind the server's, in milliseconds. It stays 0,
// which means device time, for as long as the server can't be reached.
let offset = 0;
let syncing: Promise<void> | null = null;

function sync() {
  syncing ??= measureOffset().finally(() => {
    syncing = null;
  });
  return syncing;
}

async function measureOffset() {
  try {
    const sent = Date.now();
    const response = await fetch("/api/time", { cache: "no-store" });
    const received = Date.now();
    const { now } = await response.json();
    // The server read its clock about halfway through the round trip.
    if (Number.isFinite(now)) offset = now - (sent + received) / 2;
  } catch {
    // Offline or blocked: keep what we have.
  }
}

/** YYYY-MM-DD hh:mm:ss in the visitor's own time zone. */
function format(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const day = [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())];
  const time = [date.getHours(), date.getMinutes(), date.getSeconds()].map(pad);
  return `${day.join("-")} ${time.join(":")}`;
}

/** Empty until it runs in the browser: a prerendered page can't know the time. */
export function Clock({ className }: { className?: string }) {
  const [text, setText] = useState("");

  useEffect(() => {
    let timer = 0;
    const tick = () => {
      window.clearTimeout(timer);
      const now = Date.now() + offset;
      setText(format(new Date(now)));
      // Wake up just after the next second starts, so ticks never drift.
      timer = window.setTimeout(tick, 1000 - (now % 1000) + 5);
    };
    let active = true;
    const resync = () => {
      // The device may have slept or changed networks while the page was hidden.
      if (document.visibilityState !== "visible") return;
      sync().then(() => {
        if (active) tick();
      });
    };

    timer = window.setTimeout(tick);
    resync();
    document.addEventListener("visibilitychange", resync);
    return () => {
      active = false;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", resync);
    };
  }, []);

  return <time className={className}>{text}</time>;
}
