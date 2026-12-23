"use client";

import { Share, X } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadEntries, shareEntry, type Entry } from "@/lib/entries";
import { FestiveLights, Photo } from "./Photo";
import { TabBar } from "./TabBar";
import { VisitCard, visitDate } from "./VisitCard";

const FILTERS: Record<string, (e: Entry) => boolean> = {
  All: () => true,
  Loved: (e) => e.items.some((i) => i.rating === "Loved it"),
  Quiet: (e) => e.room === "Quiet",
  "Would go back": (e) => e.go_back === "Yes",
};

export function Journal() {
  const [list, setList] = useState<Entry[] | null>(null);
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState<Entry | null>(null);
  const [note, setNote] = useState("");
  useEffect(() => { loadEntries().then(setList); }, []);
  const shown = (list ?? []).filter(FILTERS[filter]);
  const share = async (e: Entry) => {
    const r = await shareEntry(e);
    setNote(r === "copied" ? "Link copied" : r === "failed" ? "Couldn't share yet. Try again in a moment." : "");
  };

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", duration: 0.4, bounce: 0.12 }}>
      <div className="screen">
        <div className="scroll !pb-32">
          <h1 className="title">Journal</h1>
          <div className="-mx-5 my-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
            {Object.keys(FILTERS).map((f) => <button key={f} className="pill shrink-0 !h-11 !text-[15px]" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}
          </div>
          {list && !shown.length && (
            <div className="pt-20 text-center">
              <p className="text-[22px] font-bold tracking-[-.02em]">{list.length ? "Nothing here yet" : "Your first visit goes here"}</p>
              <p className="mx-auto mb-6 mt-2 max-w-[260px] text-[var(--soft)]">{list.length ? "Try another filter." : "Save one cafe and start remembering what you loved."}</p>
              {!list.length && <Link href="/" className="btn">Find a cafe</Link>}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            {shown.map((e, i) => (
              <motion.button key={e.id} data-sky={e.sky} onClick={() => { setNote(""); setOpen(e); }} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 6) * 0.05 }}
                className="relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[24px] p-4 text-left text-white">
                <Photo src={e.photo_url || `/photos/${e.cafe_id}.jpg`} /><div className="scrim" /><FestiveLights date={e.visited_at} />
                <b className="relative text-[17px] font-semibold leading-tight">{e.cafe_name}</b>
                <span className="relative mt-1 text-[14px] opacity-85">{visitDate(e.visited_at)}</span>
              </motion.button>
            ))}
          </div>
        </div>
        <TabBar />
      </div>
      <AnimatePresence>
        {open && (
          <motion.div role="dialog" aria-modal="true" aria-label={open.cafe_name} className="fill z-30 flex flex-col bg-[var(--bg)] p-5 pt-[calc(24px+env(safe-area-inset-top))]" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}>
            <button aria-label="Close" onClick={() => setOpen(null)} className="plate round mb-4 self-end !rounded-full"><X size={20} /></button>
            <VisitCard entry={open} className="min-h-0 flex-1" />
            <p aria-live="polite" className="min-h-9 pt-2 text-center text-[15px] text-[var(--soft)]">{note}</p>
            <button className="btn" onClick={() => share(open)}><Share size={19} aria-hidden /> Share</button>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
