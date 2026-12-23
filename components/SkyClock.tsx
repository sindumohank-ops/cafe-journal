"use client";

import { useEffect } from "react";
import { skyForHour } from "@/lib/sky";

// Keeps the sky in step with the local time while the app stays open.
export function SkyClock() {
  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      if (!root.dataset.skyForced) root.dataset.sky = skyForHour(new Date().getHours());
    };
    update();
    const timer = setInterval(update, 30_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return null;
}
