# Cafe Experience Journal: PRD and build brief

Working name: **Window Seat** (keep the name in one constant so it is easy to change).

## 1. PRD

**Problem.** People love trying cafes but forget what they ordered and why they liked a place. Writing it up feels like work.

**User.** Meera, 42, IT professional in Hyderabad. Free on weekends. Likes new food, journalling, and swapping places with friends and family who share her taste. (Persona is an assumption, not research.)

**Goal.** Capture a cafe visit in under a minute of tapping, using the time spent waiting for food.

**Happy path.** Vibe quiz > first cafe suggestion > arrive > choose order > journal while waiting > food arrives, rate it > story drafted > save > share.

**Out of scope.** Real friend accounts, chat, live menus, GIF or video uploads, background location.

**Success.** An entry can be finished without typing, and a friend can open the shared page without logging in.

## 2. Rules for Claude Code

- I am a designer, new to code. Explain anything I must do in one plain sentence.
- Work one phase at a time. At the end of each phase, stop, list what changed, and tell me what to check.
- **Never run git commit or git push.** I commit myself.
- Keep it simple: no state library, no component library, no extra packages beyond those listed.
- Speed matters. I have under an hour. Do not write tests or refactor.
- If something is broken for more than 3 minutes, use the simplest fallback and tell me.

## 3. Stack

Next.js (App Router, TypeScript), Tailwind CSS, `motion` for animation, `lucide-react` for icons, `@supabase/supabase-js`.

Mobile layout. On screens wider than 500px, show the app in a centred phone-sized frame (390 x 844, 48px corners) on a soft sky background. Below 500px, fill the screen and respect safe areas.

## 4. Look and feel

Warm, playful and clear, with an iOS feel: large left-aligned titles, floating rounded tab bar, bottom sheets, sticky main button, 44px minimum touch targets.

**Signature element: the arched window.** Every main photo sits inside a tall arched window frame (fully rounded top, 28px bottom corners). The sky shows around it. The same arch is used for cafe pictures, journal cards and the share card. Do not copy any other app's shapes, mascots or colours.

**The sky is the theme.** Pick it from the local time and crossfade over 800ms when it changes. Set as CSS variables.

| Sky | Hours | Gradient, top to bottom | Text | Button | Button text |
|---|---|---|---|---|---|
| Morning | 5-11 | #CFE3FF to #D9D0FB | #1F2250 | #5B4BDB | #FFFFFF |
| Afternoon | 11-16 | #BDE3FB to #EAF7FF | #0E3350 | #1467B8 | #FFFFFF |
| Evening | 16-19 | #F9B9A0 to #DDB0E0 | #3D1A4A | #8A2E7A | #FFFFFF |
| Night | 19-5 | #12163A to #2F2866 | #F3EFFF | #FFD27A | #2A1B4F |

Cards: white at 88% opacity with dark text by day; #242658 with light text at night. Radius 24px. Buttons are full pills, 54px high.

**Type.** Headings: Bricolage Grotesque, bold, 32px for screen titles. Body: Figtree, 16px, never below 13px. Load both with next/font/google.

**Motion.** Fast and useful, 200-350ms springs. Selected choices scale up slightly and show a tick. Screens slide in the direction of travel. One big moment only: on save, the photo drops into the arched window, the frame lights up, and the card slides into the journal. Respect reduced motion.

**Festival frame.** From 15 December to 6 January, hang a string of small twinkling lights around the arch on finished cards. Nothing else festive.

**Copy.** Friendly, short, sentence case. Buttons say what happens: "Food's here", "Save this visit".

## 5. Screens

1. **Your vibe.** One question per screen, progress dots, big choices with an icon and colour, moves on by itself after a tap, back button.
   - What's your weekend mood? Slow and quiet / Chatty / Exploring / Celebrating
   - What do you order first? Coffee / Tea / Something sweet / A full meal
   - Who's usually with you? Just me / Friends / Family / Partner
   - Then a result: a cafe type such as "Slow Sunday Sipper", with one line of explanation.
2. **Your first cafe.** One large cafe card in the arch. "Asha loved this, and it fits your vibe." Main button: "I'm here". Second: "Show me another". Tabs at the bottom: Discover, Journal.
3. **You're here.** Ask for location only after a tap on "I'm here". Match to the nearest cafe within 150m. If two are close, ask which one. If refused, failed or too far away, show the 3 cafes to pick from. Never block the user.
   - Demo mode: adding `?demo=1` to the address skips location and picks Roastery. `?sky=morning|afternoon|evening|night` forces a sky.
4. **What to order.** Short menu in simple rows: name, price, tag ("Asha loved this" or "People with your taste"). Tap to add. Sticky button: "I've ordered (2)".
5. **While you wait.** One prompt based on the cafe, such as "What made you pick this place today?", with 6 mood buttons (choose up to 2): Relaxed, Curious, Happy, Tired, Inspired, Social. Below it, "Add a photo" using a file input that accepts images, so it offers camera or library. Sticky button: "Food's here".
6. **Food's here.** Each ordered item gets three big buttons: Not for me / Good / Loved it. Then two questions: How was the room? Quiet / Cosy / Buzzing / Loud. Go back? Yes / If nearby / No.
7. **Your story.** Two lines drafted from the taps, shown under the photo in the arch. Actions: "Save this visit", "Try another version", "Edit". Then the save moment, a "Share" button (use the phone's share sheet, fall back to copying the link), and one suggestion for the next cafe.
8. **Journal.** Two-column grid of arched cards, each keeping the sky from its visit. Filters: All, Loved, Quiet, Would go back. Empty state invites the first visit.
9. **Shared page** at `/s/[id]`. Works without login. Photo, cafe, date, story, what they loved, and a "Get directions" button that opens Google Maps with the coordinates.

Keep unfinished answers in localStorage so a refresh loses nothing.

## 6. Data

Put this in `lib/data.ts`. **Menus, prices and friends are sample data.** Show a small "Sample menu" label on the menu screen.

| Cafe | Area | Lat | Lng | Friend | Room |
|---|---|---|---|---|---|
| Roastery Coffee House | Banjara Hills | 17.4234 | 78.4316 | Asha | Cosy |
| Conçu | Jubilee Hills | 17.4367 | 78.3996 | Ravi | Quiet |
| Habitat Cafe | Banjara Hills | 17.4210 | 78.4431 | Farah | Buzzing |

Give each cafe 6 plausible sample items with rupee prices: 2 coffees, 1 other drink, 1 savoury, 2 sweet.

Photos: use files in `/public/photos` named `roastery.jpg`, `concu.jpg`, `habitat.jpg`. If a file is missing, show a simple illustrated table with a cup inside the arch, in the sky colours. Never show a broken image.

## 7. Story draft

Write `lib/story.ts` with a function that builds two natural sentences from the cafe, moods, ratings, room and go-back answer, with 3 variations. Use only facts the user tapped. Never invent tastes or events. In the interface call it "Your story", not AI, unless phase 5 is done.

## 8. Supabase

Run this once in the SQL editor:

```sql
create table public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  cafe_id text not null,
  cafe_name text not null,
  area text,
  lat double precision,
  lng double precision,
  visited_at timestamptz not null default now(),
  sky text not null,
  moods text[] not null default '{}',
  items jsonb not null default '[]',
  room text,
  go_back text,
  story text,
  photo_url text,
  is_shared boolean not null default false
);

alter table public.entries enable row level security;
grant select, insert, update, delete on public.entries to authenticated;

create policy "Own entries only" on public.entries
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function public.get_shared_entry(entry_id uuid)
returns table (
  cafe_name text, area text, lat double precision, lng double precision,
  visited_at timestamptz, sky text, moods text[], items jsonb,
  room text, go_back text, story text, photo_url text
)
language sql stable security definer set search_path = ''
as $$
  select e.cafe_name, e.area, e.lat, e.lng, e.visited_at, e.sky, e.moods,
         e.items, e.room, e.go_back, e.story, e.photo_url
  from public.entries e
  where e.id = entry_id and e.is_shared;
$$;

revoke all on function public.get_shared_entry(uuid) from public;
grant execute on function public.get_shared_entry(uuid) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Upload to own folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
```

- Sign in with `supabase.auth.signInAnonymously()` on first load. Reuse the existing session.
- Shrink photos in the browser to 1200px wide JPEG before upload. Path: `{user_id}/{random uuid}.jpg`. Do not use upsert.
- Set `is_shared` to true only when the user taps Share.
- The shared page calls `get_shared_entry` through `supabase.rpc`.
- If Supabase fails, save to localStorage and show the entry anyway.
- `.env.local` holds `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Never use or ask for the secret key.

## 9. Phases

1. **Shell.** Next.js app in this folder, phone frame, sky theme, fonts, tab bar, arch component. Stop.
2. **Flow.** Screens 1 to 8 working with sample data and localStorage. Stop.
3. **Supabase.** Sign-in, save, photo upload, journal, shared page. Stop.
4. **Polish.** The save moment, choice feedback, screen transitions, festival lights, empty and error states. Check at 390px wide. Stop.
5. **Only if I ask.** AI-written story through Vercel AI Gateway in a server route, with a 5 second limit and `lib/story.ts` as the fallback.
