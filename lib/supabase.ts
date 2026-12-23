import { createClient } from "@supabase/supabase-js";

// The publishable key is meant to be public. The database rules protect each person's entries.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://whecxzkwqelaydsklyhj.supabase.co";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_7sOaIbhw0EQVXb7ikZKsvA_ZkO6W3sV";

export const supabase = createClient(url, key);

let pending: Promise<string> | null = null;

// Signs in quietly, with no form, and returns the user's id.
export function signIn() {
  pending ??= (async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) return data.session.user.id;
    const res = await supabase.auth.signInAnonymously();
    if (res.error || !res.data.user) throw res.error ?? new Error("Sign-in failed");
    return res.data.user.id;
  })().catch((e) => {
    pending = null;
    throw e;
  });
  return pending;
}
