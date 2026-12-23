import type { Entry } from "@/lib/entries";
import { FestiveLights, Photo } from "./Photo";

export const visitDate = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

export function VisitCard({ entry, className = "", children }: { entry: Entry; className?: string; children?: React.ReactNode }) {
  const loved = entry.items.filter((i) => i.rating === "Loved it").map((i) => i.name);
  return (
    <article data-sky={entry.sky} className={`relative flex flex-col justify-end overflow-hidden rounded-[30px] text-white ${className}`}>
      <Photo src={entry.photo_url || `/photos/${entry.cafe_id}.jpg`} />
      <div className="scrim" />
      <FestiveLights date={entry.visited_at} />
      <div className="relative p-6">
        <p className="text-[14px] font-medium opacity-85">{visitDate(entry.visited_at)} · {entry.area}</p>
        <h2 className="mt-1 text-[26px] font-bold leading-tight tracking-[-.02em]">{entry.cafe_name}</h2>
        {children ?? <p className="serif mt-3 text-[18px] leading-[1.42]">{entry.story}</p>}
        {loved.length > 0 && <p className="mt-4 text-[14px] opacity-85">Loved: {loved.join(", ")}</p>}
      </div>
    </article>
  );
}
