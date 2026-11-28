// Supabase is used for accounts only: register, log in, and saving a letter to your account.
// The URL and publishable key are designed to be public (they're used in the browser).
// Never put the secret or service_role key here.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// null if the keys aren't set yet, so the rest of the site still works without accounts.
export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

// What we save to the tenant's account when they click "Save to my account" in Box 3.
export type SavedCase = {
  status: string;
  nextStep: string;
  landlordName: string;
  letterType: string;
  letter: string;
  savedOn: string; // "28 November 2026"
};
