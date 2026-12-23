import type { Sky } from "./sky";
import { signIn, supabase } from "./supabase";

export type OrderedItem = { name: string; rating?: string };
export type Entry = {
  id: string; cafe_id: string; cafe_name: string; area: string; lat: number; lng: number;
  visited_at: string; sky: Sky; moods: string[]; items: OrderedItem[];
  room?: string; go_back?: string; story?: string; photo_url?: string | null; is_shared: boolean;
};

const KEY = "window-seat-unsynced";

export function readLocal(): Entry[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
}
function writeLocal(list: Entry[]) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage full or blocked */ }
}

async function upload(entry: Entry): Promise<Entry> {
  const user = await signIn();
  let photo = entry.photo_url ?? null;
  if (photo?.startsWith("data:")) {
    const path = `${user}/${crypto.randomUUID()}.jpg`;
    const blob = await (await fetch(photo)).blob();
    const { error } = await supabase.storage.from("photos").upload(path, blob, { contentType: "image/jpeg" });
    if (error) throw error;
    photo = supabase.storage.from("photos").getPublicUrl(path).data.publicUrl;
  }
  const saved = { ...entry, photo_url: photo };
  const { error } = await supabase.from("entries").insert(saved);
  // 23505 means an earlier try already saved this entry.
  if (error && error.code !== "23505") throw error;
  return saved;
}

// Saves online. If that fails, keeps the entry on this device and says so.
export async function saveEntry(entry: Entry): Promise<{ entry: Entry; online: boolean }> {
  try {
    return { entry: await upload(entry), online: true };
  } catch (e) {
    console.warn("Saved on this device only:", e);
    writeLocal([entry, ...readLocal().filter((x) => x.id !== entry.id)]);
    return { entry, online: false };
  }
}

export async function loadEntries(): Promise<Entry[]> {
  for (const e of readLocal()) {
    try {
      await upload(e);
      writeLocal(readLocal().filter((x) => x.id !== e.id));
    } catch { break; }
  }
  const local = readLocal();
  try {
    await signIn();
    const { data, error } = await supabase.from("entries").select("*").order("visited_at", { ascending: false });
    if (error) throw error;
    return [...local, ...(data as Entry[])];
  } catch {
    return local;
  }
}

// Returns "shared", "copied", "cancelled" or "failed".
export async function shareEntry(entry: Entry) {
  try {
    await signIn();
    const { data, error } = await supabase.from("entries").update({ is_shared: true }).eq("id", entry.id).select("id");
    if (error || !data?.length) return "failed";
  } catch { return "failed"; }
  const url = `${location.origin}/s/${entry.id}`;
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try { await navigator.share({ title: entry.cafe_name, text: entry.story, url }); return "shared"; }
    catch (e) { if ((e as Error).name === "AbortError") return "cancelled"; }
  }
  try { await navigator.clipboard.writeText(url); return "copied"; } catch { return "failed"; }
}

export function shrinkPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const src = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1200 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(src);
      resolve(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(src); reject(new Error("Could not read that photo")); };
    img.src = src;
  });
}
