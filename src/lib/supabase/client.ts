import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY || "";

export const isDemoMode = !supabaseUrl || !supabaseKey || supabaseUrl.includes("demo-project");

export function createClient() {
  if (isDemoMode) {
    // Return a dummy placeholder — in demo mode, AuthProvider bypasses Supabase calls
    return createBrowserClient<Database>(
      "https://placeholder.supabase.co",
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBsYWNlaG9sZGVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDAwMDAwMDAsImV4cCI6MjAwMDAwMDAwMH0.placeholder"
    );
  }
  return createBrowserClient<Database>(supabaseUrl, supabaseKey);
}
