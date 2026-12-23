"use client";

import { Camera, Check, ChevronLeft, Heart, Link2, LoaderCircle, MapPin, Pencil, Plus, RefreshCw, Share } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CAFES, MOODS, RATINGS, RETURNS, ROOMS, VIBE, cafeById, cafeType, metresBetween, rankCafes, type Cafe } from "@/lib/data";
import { saveEntry, shareEntry, shrinkPhoto, type Entry, type OrderedItem } from "@/lib/entries";
import type { Sky } from "@/lib/sky";
import { draftStory } from "@/lib/story";
import { Photo } from "./Photo";
import { TabBar } from "./TabBar";
import { VisitCard } from "./VisitCard";

type Step = "vibe" | "type" | "pick" | "order" | "wait" | "rate" | "story" | "saved";
type Draft = {
  step: Step; vibe: string[]; pick: number; cafe?: string; items: OrderedItem[]; moods: string[];
  photo?: string; room?: string; back?: string; story?: string; version: number; id?: string; at?: string;
};
const EMPTY: Draft = { step: "vibe", vibe: [], pick: 0, items: [], moods: [], version: 0 };
const KEY = "window-seat-draft";

export function Flow() {
  const [d, setD] = useState<Draft | null>(null);
  const [saved, setSaved] = useState<{ entry: Entry; online: boolean } | null>(null);
  const set = (p: Partial<Draft>) => setD((x) => ({ ...(x ?? EMPTY), ...p }));

  useEffect(() => {
    let start = EMPTY;
    try { start = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { /* start fresh */ }
    setD(start);
  }, []);
  useEffect(() => {
    if (!d) return;
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* keep going without it */ }
  }, [d]);

  if (!d) return null;
  const cafe = cafeById(d.cafe ?? "");
  const props = { d, set, cafe };
  // After a save, the next visit starts from the suggestion, not the quiz.
  const fresh = (vibe: string[], pick: number): Draft => ({ ...EMPTY, vibe, pick, step: "pick" });

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", duration: 0.4, bounce: 0.1 }}>
      <AnimatePresence initial={false}>
        <motion.div key={d.step} className="fill" initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }}>
          {d.step === "vibe" && <Vibe {...props} />}
          {d.step === "type" && <TypeScreen {...props} />}
          {d.step === "pick" && <Pick {...props} />}
          {d.step === "order" && <Order {...props} />}
          {d.step === "wait" && <Wait {...props} />}
          {d.step === "rate" && <Rate {...props} />}
          {d.step === "story" && (
            <Story {...props} onSaved={(r) => {
              setSaved(r);
              setD({ ...fresh(d.vibe, (d.pick + 1) % CAFES.length), step: "saved" });
            }} />
          )}
          {d.step === "saved" && (saved ? <Saved {...saved} next={rankCafes(d.vibe).find((c) => c.id !== saved.entry.cafe_id)!} onNext={(c) => set({ step: "pick", pick: rankCafes(d.vibe).indexOf(c) })} /> : <Pick {...props} />)}
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}

type P = { d: Draft; set: (p: Partial<Draft>) => void; cafe: Cafe };

function Vibe({ d, set }: P) {
  const i = Math.min(d.vibe.length, VIBE.length - 1);
  const [chosen, setChosen] = useState<string | null>(null);
  const q = VIBE[i];
  const choose = (o: string) => {
    if (chosen) return;
    setChosen(o);
    setTimeout(() => {
      const vibe = [...d.vibe.slice(0, i), o];
      setChosen(null);
      set({ vibe, step: vibe.length === VIBE.length ? "type" : "vibe" });
    }, 320);
  };
  return (
    <div className="fill flex flex-col text-white">
      <AnimatePresence initial={false}>
        <motion.div key={i} className="fill" initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
          <Photo src={`/photos/${q.photo}.jpg`} /><div className="scrim" />
        </motion.div>
      </AnimatePresence>
      <div className="relative px-5 pt-[calc(22px+env(safe-area-inset-top))]">
        <div className="flex gap-1.5" role="img" aria-label={`Question ${i + 1} of ${VIBE.length}`}>
          {VIBE.map((_, n) => <span key={n} className={`h-[3px] flex-1 rounded-full ${n <= i ? "bg-white" : "bg-white/35"}`} />)}
        </div>
        {i > 0 && <button aria-label="Back" className="glass round mt-4" onClick={() => set({ vibe: d.vibe.slice(0, -1) })}><ChevronLeft size={22} /></button>}
      </div>
      <motion.div key={q.q} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="relative mt-auto px-5 pb-[calc(32px+env(safe-area-inset-bottom))]">
        <h1 className="title mb-5">{q.q}</h1>
        <div className="grid gap-2.5">
          {q.options.map((o) => (
            <button key={o} onClick={() => choose(o)} aria-pressed={chosen === o}
              className={`flex h-14 items-center justify-between rounded-2xl px-5 text-[17px] font-medium transition-colors ${chosen === o ? "border border-white bg-white text-[#17142b]" : "glass"}`}>
              {o}{chosen === o && <Check size={20} aria-hidden />}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function TypeScreen({ d, set }: P) {
  const [name, line] = cafeType(d.vibe[0]);
  return (
    <div className="fill flex flex-col justify-end text-white">
      <Photo src="/photos/concu-2.jpg" /><div className="scrim" />
      <div className="relative px-5 pb-[calc(32px+env(safe-area-inset-bottom))]">
        <p className="text-[17px] font-medium opacity-85">You&apos;re a</p>
        <h1 className="mt-1 text-[44px] font-bold leading-[1.02] tracking-[-.035em]">{name}</h1>
        <p className="serif mb-7 mt-4 text-[20px] leading-snug">{line}</p>
        <button className="btn light" onClick={() => set({ step: "pick" })}>Find my first cafe</button>
        <button className="btn quiet" onClick={() => set({ step: "vibe", vibe: [] })}>Answer again</button>
      </div>
    </div>
  );
}

function Pick({ d, set }: P) {
  const ranked = useMemo(() => rankCafes(d.vibe), [d.vibe]);
  const cafe = ranked[d.pick % ranked.length];
  const [state, setState] = useState<"idle" | "finding" | "choose">("idle");
  const [near, setNear] = useState<Cafe[]>([]);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const arrive = (c: Cafe) => set({ step: "order", cafe: c.id, items: [], id: crypto.randomUUID(), at: new Date().toISOString() });

  const locate = () => {
    if (new URLSearchParams(location.search).get("demo") === "1") return arrive(cafe);
    setState("finding");
    const fail = () => { if (alive.current) { setNear([]); setState("choose"); } };
    if (!navigator.geolocation) return fail();
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (!alive.current) return;
      const close = CAFES.filter((c) => metresBetween(coords.latitude, coords.longitude, c.lat, c.lng) < 150);
      if (close.length === 1) arrive(close[0]);
      else { setNear(close); setState("choose"); }
    }, fail, { timeout: 7000, enableHighAccuracy: true });
  };

  return (
    <div className="fill text-white">
      <AnimatePresence initial={false}>
        <motion.div key={cafe.id} className="fill" initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
          <Photo src={`/photos/${cafe.id}.jpg`} /><div className="scrim" />
        </motion.div>
      </AnimatePresence>
      <div className="fill flex flex-col justify-end px-5 pb-[calc(100px+env(safe-area-inset-bottom))]">
        <span className="glass mb-4 inline-flex h-9 items-center gap-2 self-start rounded-full px-4 text-[14px] font-medium"><Heart size={15} aria-hidden /> {cafe.friend} loved this</span>
        <h1 className="text-[40px] font-bold leading-[1.04] tracking-[-.035em]">{cafe.name}</h1>
        <p className="mt-2 flex items-center gap-1.5 text-[16px] opacity-90"><MapPin size={16} aria-hidden /> {cafe.area} · {cafe.room}</p>
        <p className="mb-6 mt-3 text-[17px] leading-snug opacity-95">{cafe.line}</p>
        <button className="btn light" onClick={locate} disabled={state === "finding"}>
          {state === "finding" ? <><LoaderCircle size={20} className="animate-spin" aria-hidden /> Finding you</> : "I'm here"}
        </button>
        <button className="btn quiet" onClick={() => set({ pick: (d.pick + 1) % ranked.length })}>Show me another</button>
      </div>
      <TabBar />
      <AnimatePresence>
        {state === "choose" && (
          <motion.div className="fill z-30 flex items-end bg-black/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setState("idle")}>
            <motion.div role="dialog" aria-modal="true" aria-label="Choose your cafe" onClick={(e) => e.stopPropagation()} initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }}
              className="w-full rounded-t-[32px] bg-[var(--bg)] px-5 pb-[calc(28px+env(safe-area-inset-bottom))] pt-7 text-[var(--ink)]">
              <h2 className="text-[24px] font-bold tracking-[-.02em]">Which cafe are you at?</h2>
              <p className="mb-4 mt-1 text-[var(--soft)]">{near.length ? "These are close together." : "We couldn't match your location to a cafe."}</p>
              {(near.length ? near : CAFES).map((c) => (
                <button key={c.id} onClick={() => arrive(c)} className="flex w-full items-center gap-4 border-t border-[var(--line)] py-3 text-left">
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl"><Photo src={`/photos/${c.id}.jpg`} /></span>
                  <span><b className="block font-semibold">{c.name}</b><span className="text-[15px] text-[var(--soft)]">{c.area}</span></span>
                </button>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const Back = ({ onClick }: { onClick: () => void }) => (
  <button aria-label="Back" onClick={onClick} className="plate round -ml-1 mb-5 !rounded-full"><ChevronLeft size={22} /></button>
);

function Order({ d, set, cafe }: P) {
  const has = (n: string) => d.items.some((i) => i.name === n);
  const toggle = (n: string) => set({ items: has(n) ? d.items.filter((i) => i.name !== n) : [...d.items, { name: n }] });
  return (
    <div className="screen">
      <div className="flex-1 overflow-y-auto [scrollbar-width:none]">
        <header className="relative flex h-60 flex-col justify-between p-5 pt-[calc(20px+env(safe-area-inset-top))] text-white">
          <Photo src={`/photos/${cafe.id}-2.jpg`} /><div className="scrim" />
          <button aria-label="Back" className="glass round relative" onClick={() => set({ step: "pick" })}><ChevronLeft size={22} /></button>
          <div className="relative"><p className="text-[15px] font-medium opacity-90">You&apos;re at {cafe.name}</p><h1 className="title">What did you order?</h1></div>
        </header>
        <ul className="bg-[var(--bg)] px-5 pt-2">
          {cafe.menu.map((m) => (
            <li key={m.name} className="border-b border-[var(--line)] last:border-0">
              <button aria-pressed={has(m.name)} onClick={() => toggle(m.name)} className="flex w-full items-center gap-4 py-3.5 text-left">
                <span className="flex-1">
                  <b className="block text-[17px] font-semibold">{m.name}</b>
                  <span className="block text-[15px] text-[var(--soft)]">{m.note} · ₹{m.price}</span>
                  {m.tag && <span className="mt-1 flex items-center gap-1.5 text-[14px] font-medium text-[var(--accent)]"><Heart size={13} aria-hidden /> {m.tag}</span>}
                </span>
                <motion.span animate={{ scale: has(m.name) ? [1, 1.18, 1] : 1 }} transition={{ duration: 0.25 }}
                  className={`round shrink-0 ${has(m.name) ? "bg-[var(--accent)] text-[var(--on-accent)]" : "plate !rounded-full"}`}>
                  {has(m.name) ? <Check size={20} /> : <Plus size={20} />}
                </motion.span>
              </button>
            </li>
          ))}
          <li className="py-4 text-[14px] text-[var(--soft)]">Sample menu for this demo</li>
        </ul>
      </div>
      <div className="foot"><button className="btn disabled:opacity-40" disabled={!d.items.length} onClick={() => set({ step: "wait" })}>{d.items.length ? `I've ordered (${d.items.length})` : "Pick at least one"}</button></div>
    </div>
  );
}

function Wait({ d, set, cafe }: P) {
  const [error, setError] = useState("");
  const toggle = (m: string) => set({ moods: d.moods.includes(m) ? d.moods.filter((x) => x !== m) : [...d.moods, m].slice(-2) });
  const add = async (f?: File) => {
    if (!f) return;
    try { set({ photo: await shrinkPhoto(f) }); setError(""); } catch { setError("That photo didn't open. Try another one."); }
  };
  return (
    <div className="screen">
      <div className="scroll">
        <Back onClick={() => set({ step: "order" })} />
        <p className="font-medium text-[var(--soft)]">While you wait</p>
        <h1 className="serif mt-1 text-[32px] font-semibold leading-[1.15] tracking-[-.015em]">{cafe.prompt}</h1>
        <p className="mb-3 mt-6 font-medium">How do you feel? Pick up to two.</p>
        <div className="flex flex-wrap gap-2">{MOODS.map((m) => <button key={m} className="pill" aria-pressed={d.moods.includes(m)} onClick={() => toggle(m)}>{m}</button>)}</div>
        <label className="plate relative mt-7 flex h-60 cursor-pointer flex-col items-center justify-center overflow-hidden focus-within:outline-2">
          {d.photo ? <><Photo src={d.photo} /><span className="glass absolute bottom-3 right-3 flex h-10 items-center gap-2 rounded-full px-4 text-[15px] font-medium"><Camera size={16} aria-hidden /> Change</span></>
            : <><Camera size={28} strokeWidth={1.6} aria-hidden /><b className="mt-3 font-semibold">Add a photo</b><span className="text-[15px] text-[var(--soft)]">Your table, the light, the food</span></>}
          <input type="file" accept="image/*" className="absolute inset-0 cursor-pointer opacity-0" aria-label="Add a photo" onChange={(e) => add(e.target.files?.[0])} />
        </label>
        <p aria-live="polite" className="mt-2 text-[15px]">{error}</p>
      </div>
      <div className="foot"><button className="btn" onClick={() => set({ step: "rate" })}>Food&apos;s here</button></div>
    </div>
  );
}

function Choice({ label, options, value, onPick }: { label: string; options: string[]; value?: string; onPick: (o: string) => void }) {
  return (
    <fieldset className="mt-6">
      <legend className="mb-3 text-[17px] font-semibold">{label}</legend>
      <div className="flex gap-2">{options.map((o) => <button key={o} className="pill flex-1 !px-1 !text-[15px]" aria-pressed={value === o} onClick={() => onPick(o)}>{o}</button>)}</div>
    </fieldset>
  );
}

function Rate({ d, set }: P) {
  const ready = d.items.every((i) => i.rating) && d.room && d.back;
  return (
    <div className="screen">
      <div className="scroll">
        <Back onClick={() => set({ step: "wait" })} />
        <h1 className="title">How was it?</h1>
        {d.items.map((it) => <Choice key={it.name} label={it.name} options={RATINGS} value={it.rating} onPick={(r) => set({ items: d.items.map((x) => (x.name === it.name ? { ...x, rating: r } : x)) })} />)}
        <div className="mt-7 border-t border-[var(--line)]" />
        <Choice label="How was the room?" options={ROOMS} value={d.room} onPick={(room) => set({ room })} />
        <Choice label="Would you go back?" options={RETURNS} value={d.back} onPick={(back) => set({ back })} />
      </div>
      <div className="foot"><button className="btn disabled:opacity-40" disabled={!ready} onClick={() => set({ step: "story", story: undefined })}>{ready ? "See my story" : "Answer each one"}</button></div>
    </div>
  );
}

function Story({ d, set, cafe, onSaved }: P & { onSaved: (r: { entry: Entry; online: boolean }) => void }) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const entry: Entry = {
    id: d.id!, cafe_id: cafe.id, cafe_name: cafe.name, area: cafe.area, lat: cafe.lat, lng: cafe.lng, visited_at: d.at!,
    sky: (document.documentElement.dataset.sky as Sky) ?? "morning", moods: d.moods, items: d.items, room: d.room, go_back: d.back, photo_url: d.photo ?? null, is_shared: false,
  };
  const story = d.story ?? draftStory(entry, d.version);
  return (
    <div className="screen">
      <div className="scroll flex flex-col">
        <div className="mb-4 flex items-center gap-3"><button aria-label="Back" onClick={() => set({ step: "rate" })} className="plate round !rounded-full"><ChevronLeft size={22} /></button><h1 className="text-[24px] font-bold tracking-[-.02em]">Your story</h1></div>
        <VisitCard entry={{ ...entry, story }} className="min-h-[430px] flex-1">
          {editing
            ? <textarea autoFocus aria-label="Your story" value={story} maxLength={280} onChange={(e) => set({ story: e.target.value })} className="glass serif mt-3 h-36 w-full resize-none rounded-2xl p-4 text-[18px] leading-snug" />
            : <motion.p key={story} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="serif mt-3 text-[18px] leading-[1.42]">{story}</motion.p>}
        </VisitCard>
        <div className="mt-3 flex gap-2">
          <button className="pill flex flex-1 items-center justify-center gap-2 !text-[15px]" onClick={() => { setEditing(false); set({ story: undefined, version: d.version + 1 }); }}><RefreshCw size={16} aria-hidden /> Try another</button>
          <button className="pill flex flex-1 items-center justify-center gap-2 !text-[15px]" onClick={() => setEditing(!editing)}>{editing ? <Check size={16} aria-hidden /> : <Pencil size={16} aria-hidden />} {editing ? "Done" : "Edit"}</button>
        </div>
      </div>
      <div className="foot"><button className="btn" disabled={busy} onClick={async () => { setBusy(true); onSaved(await saveEntry({ ...entry, story })); }}>
        {busy ? <><LoaderCircle size={20} className="animate-spin" aria-hidden /> Saving</> : "Save this visit"}</button></div>
    </div>
  );
}

function Saved({ entry, online, next, onNext }: { entry: Entry; online: boolean; next: Cafe; onNext: (c: Cafe) => void }) {
  const [note, setNote] = useState("");
  const share = async () => {
    const r = await shareEntry(entry);
    setNote(r === "copied" ? "Link copied" : r === "failed" ? "Sharing needs a connection. Try again in a moment." : "");
  };
  return (
    <div className="screen">
      <div className="scroll">
        <motion.div initial={{ opacity: 0, y: -90, scale: 1.12 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", duration: 0.9, bounce: 0.28 }}>
          <VisitCard entry={entry} className="h-[430px] shadow-[0_24px_50px_rgb(var(--shade)/.35)]" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <h1 className="mt-6 text-[26px] font-bold tracking-[-.02em]">Saved to your journal</h1>
          <p aria-live="polite" className="mb-4 mt-1 text-[var(--soft)]">{note || (online ? "Send it to someone who'd love this place." : "Saved on this device. It will go online when it can.")}</p>
          <div className="flex gap-2"><button className="btn" onClick={share}>{note === "Link copied" ? <Link2 size={19} aria-hidden /> : <Share size={19} aria-hidden />} Share</button><Link href="/journal" className="btn quiet plate !rounded-full">Journal</Link></div>
          <button onClick={() => onNext(next)} className="plate mt-5 flex w-full items-center gap-4 p-3 text-left">
            <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl"><Photo src={`/photos/${next.id}.jpg`} /></span>
            <span><span className="text-[14px] text-[var(--soft)]">Next weekend, {next.friend} suggests</span><b className="block text-[17px] font-semibold">{next.name}</b></span>
          </button>
        </motion.div>
      </div>
    </div>
  );
}
