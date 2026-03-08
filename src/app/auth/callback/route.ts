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
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const nextParam = searchParams.get("next");
  const errorParam = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  // Handle errors passed directly by Supabase (e.g., expired link)
  if (errorParam) {
    const errorCode = errorDescription?.includes("expired") ? "expired" : "auth_error";
    return NextResponse.redirect(`${origin}/login?error=${errorCode}`);
  }

  // Validate next parameter to prevent open redirect attacks
  const next = isValidRedirectUrl(nextParam) ? nextParam : "/verify";

  const supabase = await createClient();

  // PKCE flow (recommended): Use token_hash + type from email template
  // Email template should use: {{ .RedirectTo }}/auth/callback?token_hash={{ .TokenHash }}&type=signup
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as "signup" | "recovery" | "email",
    });

    if (!error) {
      // For password recovery, redirect to a password reset page
      if (type === "recovery") {
        return NextResponse.redirect(`${origin}/settings?reset=true`);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }

    const errorMsg = error.message?.toLowerCase() || "";
    const specificError = errorMsg.includes("expired") ? "expired" : "auth_error";
    return NextResponse.redirect(`${origin}/login?error=${specificError}`);
  }

  // Legacy flow fallback: exchange authorization code for session
  // Supports existing email templates that use {{ .ConfirmationURL }}
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }

    const errorMsg = error.message?.toLowerCase() || "";
    const specificError = errorMsg.includes("expired") ? "expired" : "auth_error";
    return NextResponse.redirect(`${origin}/login?error=${specificError}`);
  }

  return NextResponse.redirect(`${origin}/login?error=auth_error`);
}
