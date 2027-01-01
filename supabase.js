import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Replace these placeholders with your own Supabase details
const SUPABASE_URL = "https://zcauwjykcmgtxzpkjqvg.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_kBhZIfPZqQqz6Wk6kDZhlw_zYBxw3cO";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
window.supabase = supabase;
console.log("HABITFLOW Supabase client initialized!",supabase);
