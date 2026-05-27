import { createClient, SupabaseClient } from "@supabase/supabase-js";

let _supabase: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient {
  if (_supabase) return _supabase;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    // During build without env vars, return a dummy client
    // This avoids build failures; runtime will always have the real values
    console.warn(
      "Supabase env vars not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local"
    );
    // Use placeholder values to avoid constructor throw during static generation
    _supabase = createClient(
      "https://placeholder.supabase.co",
      "placeholder-key"
    );
    return _supabase;
  }

  _supabase = createClient(supabaseUrl, supabaseAnonKey);
  return _supabase;
}

export const supabase = getSupabaseClient();

export type Database = {
  public: {
    Tables: {
      documents: {
        Row: {
          id: string;
          name: string;
          category: "diarias" | "representantes" | "vigilancia";
          type: "pdf" | "xlsx";
          preview_url: string;
          download_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          category: "diarias" | "representantes" | "vigilancia";
          type: "pdf" | "xlsx";
          preview_url: string;
          download_url: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          category?: "diarias" | "representantes" | "vigilancia";
          type?: "pdf" | "xlsx";
          preview_url?: string;
          download_url?: string;
          created_at?: string;
        };
      };
    };
  };
};
