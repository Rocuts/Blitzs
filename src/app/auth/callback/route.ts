import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

/**
 * Validates that a redirect URL is safe (relative path only).
 * Prevents open redirect vulnerabilities.
 */
function isValidRedirectUrl(url: string | null): boolean {
  if (!url) return false;

  // Must start with a single forward slash (relative path)
  // Must NOT start with // (protocol-relative URL)
  // Must NOT contain :// (absolute URL with protocol)
  if (!url.startsWith("/")) return false;
  if (url.startsWith("//")) return false;
  if (url.includes("://")) return false;

  // Additional check: URL-decode and re-check for encoded attacks
  try {
    const decoded = decodeURIComponent(url);
    if (decoded.startsWith("//")) return false;
    if (decoded.includes("://")) return false;
  } catch {
    // If decoding fails, reject
    return false;
  }

  return true;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next");

  // Validate next parameter to prevent open redirect attacks
  const next = isValidRedirectUrl(nextParam) ? nextParam : "/verify";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/register?error=auth_error`);
}
