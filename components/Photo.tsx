"use client";

import { useEffect, useRef, useState } from "react";

// Fills its parent. If a file is missing, the sky shows instead of a broken image.
export function Photo({ src, className = "" }: { src: string; className?: string }) {
  const [ok, setOk] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = ref.current;
    setOk(Boolean(el?.complete && el.naturalWidth));
  }, [src]);
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} style={{ background: "linear-gradient(170deg, var(--sky), var(--sky-2))" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={ref} src={src} alt="" onLoad={() => setOk(true)} onError={() => setOk(false)}
        className="h-full w-full object-cover transition-opacity duration-500" style={{ opacity: ok ? 1 : 0 }} />
    </div>
  );
}

// String lights, shown on visits from 15 December to 6 January.
export function FestiveLights({ date }: { date: string }) {
  const d = new Date(date);
  const on = (d.getMonth() === 11 && d.getDate() >= 15) || (d.getMonth() === 0 && d.getDate() <= 6);
  if (!on) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-16">
      <svg viewBox="0 0 100 20" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 3 Q25 16 50 5 T100 4" fill="none" stroke="rgb(20 16 30 / .7)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      {[[6, 28], [17, 42], [28, 48], [39, 42], [50, 28], [61, 15], [72, 10], [83, 10], [94, 16]].map(([x, y], i) => (
        <span key={x} className="bulb" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.7}s` }} />
      ))}
    </div>
  );
}
