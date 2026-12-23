import type { Entry } from "./entries";

const list = (a: string[]) => (a.length < 2 ? (a[0] ?? "") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);

// Builds the story only from what was tapped. Nothing is invented.
export function draftStory(e: Entry, version: number) {
  const mood = list(e.moods.map((m) => m.toLowerCase()));
  const loved = list(e.items.filter((i) => i.rating === "Loved it").map((i) => i.name.toLowerCase()));
  const had = list(e.items.map((i) => i.name.toLowerCase()));
  const room = (e.room ?? "").toLowerCase();
  const day = new Date(e.visited_at).toLocaleDateString("en-IN", { weekday: "long" });

  const open = [
    `A ${room} ${day} at ${e.cafe_name}${mood ? `, feeling ${mood}` : ""}.`,
    `${e.cafe_name} was ${room} today${mood ? `, and I was feeling ${mood}` : ""}.`,
    `${day} at ${e.cafe_name}.${mood ? ` I came in ${mood}.` : ""} The room was ${room}.`,
  ][version % 3];
  const food = loved
    ? [`I loved the ${loved}.`, `The ${loved} won me over.`, `Order the ${loved}.`][version % 3]
    : `I had the ${had}.`;
  const back = {
    Yes: ["I'm already planning the next visit.", "I'll be back.", "I'd go again."],
    "If nearby": ["I'd stop by again if I'm nearby.", "Worth a stop if you're close.", "I'd return if I'm in the area."],
    No: ["Once was enough for me.", "I won't rush back.", "One visit was enough."],
  }[e.go_back ?? "Yes"]?.[version % 3];
  return `${open} ${food} ${back}`;
}
