import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { VisitCard } from "@/components/VisitCard";
import { APP_NAME } from "@/lib/app";
import type { Entry } from "@/lib/entries";
import { supabase } from "@/lib/supabase";

type Props = { params: Promise<{ id: string }> };

const getEntry = cache(async (id: string) => {
  const { data } = await supabase.rpc("get_shared_entry", { entry_id: id });
  return (data?.[0] as Entry | undefined) ?? null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await getEntry((await params).id);
  return e ? { title: `${e.cafe_name} · ${APP_NAME}`, description: e.story, openGraph: { title: e.cafe_name, description: e.story, images: e.photo_url ? [e.photo_url] : [] } } : { title: APP_NAME };
}

export default async function SharedVisit({ params }: Props) {
  const entry = await getEntry((await params).id);
  if (!entry) {
    return (
      <div className="screen items-center justify-center p-8 text-center">
        <h1 className="title">This visit isn&apos;t shared</h1>
        <p className="mb-6 mt-3 text-[var(--soft)]">The link may be wrong, or the visit was removed.</p>
        <Link href="/" className="btn">Open {APP_NAME}</Link>
      </div>
    );
  }
  return (
    <div className="screen p-5 pt-[calc(28px+env(safe-area-inset-top))]">
      <p className="mb-4 text-center font-medium">A friend loved a cafe and thought of you</p>
      <VisitCard entry={entry} className="min-h-0 flex-1" />
      <a className="btn mt-4" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${entry.lat},${entry.lng}`}>Get directions</a>
      <Link href="/" className="btn quiet">Start your own journal</Link>
    </div>
  );
}
