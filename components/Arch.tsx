"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  src?: string;
  alt: string;
  /** Width divided by height. */
  ratio?: number;
  className?: string;
};

// The signature arched window: fully rounded top, 28px bottom corners.
export function Arch({ src, alt, ratio = 0.78, className = "" }: Props) {
  const [loaded, setLoaded] = useState(false);
  const img = useRef<HTMLImageElement>(null);

  // The photo may finish loading before React is ready to hear about it.
  useEffect(() => {
    const el = img.current;
    setLoaded(Boolean(el?.complete && el.naturalWidth > 0));
  }, [src]);

  const top = `${50 * ratio}%`;
  return (
    <div
      role="img"
      aria-label={alt}
      className={`arch ${className}`}
      style={{
        aspectRatio: ratio,
        borderRadius: `50% 50% 28px 28px / ${top} ${top} 28px 28px`,
      }}
    >
      <CupByTheWindow />
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={img}
          src={src}
          alt=""
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(false)}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: loaded ? 1 : 0 }}
        />
      )}
    </div>
  );
}

// Shown whenever a photo is missing. Its colours follow the sky.
function CupByTheWindow() {
  return (
    <svg
      viewBox="0 0 312 400"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <rect width="312" height="400" fill="var(--scene-sky)" />
      <circle cx="212" cy="122" r="34" fill="var(--scene-sun)" />
      <path d="M0 262 Q70 206 150 246 T312 226 V400 H0Z" fill="var(--scene-hill)" />
      <g fill="none" stroke="var(--scene-cup)" strokeWidth="6" strokeLinecap="round" opacity=".8">
        <path d="M138 214 q-10 -14 0 -28 t0 -28" />
        <path d="M166 214 q-10 -14 0 -28 t0 -28" />
      </g>
      <rect y="318" width="312" height="82" fill="var(--scene-table)" />
      <ellipse cx="152" cy="326" rx="82" ry="11" fill="var(--scene-cup)" />
      <path d="M204 250 h10 a23 23 0 0 1 0 46 h-18" fill="none" stroke="var(--scene-cup)" strokeWidth="11" />
      <path d="M96 236 H208 V264 A52 56 0 0 1 156 320 H148 A52 56 0 0 1 96 264Z" fill="var(--scene-cup)" />
      <ellipse cx="152" cy="237" rx="56" ry="9" fill="var(--scene-coffee)" />
    </svg>
  );
}
