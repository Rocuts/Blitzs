import { createServiceClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  // SECURITY: Only allow auto-confirm in development environments.
  // In production, users MUST confirm their email via the confirmation link.
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Email auto-confirmation is disabled in production. Please check your email for a confirmation link." },
      { status: 403 }
    );
  }

  try {
    const { email, password } = await request.json();

    if (!email || typeof email !== "string" || !password || typeof password !== "string") {
      return NextResponse.json(
        { error: "Invalid request" },
        { status: 400 }
      );
    }

    // Verify credentials via GoTrue token endpoint before confirming.
    // This prevents abuse: only someone who knows the password can trigger confirmation.
    // Using the REST API directly avoids creating a server-side session.
    const signInRes = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/token?grant_type=password`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
        },
        body: JSON.stringify({ email, password }),
      }
    );

    // If sign-in succeeded, the user is already confirmed
    if (signInRes.ok) {
      return NextResponse.json({ confirmed: true });
    }

    // Check that the failure is specifically "email not confirmed"
    const signInData = await signInRes.json();
    const errorMsg = (signInData.error_description || signInData.msg || "").toLowerCase();

    if (!errorMsg.includes("not confirmed")) {
      // Wrong password or other error — return generic 401 to prevent enumeration
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Credentials are valid but email is unconfirmed.
    // Look up user via the GoTrue admin API with a filter to avoid loading all users.
    const adminRes = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/admin/users?filter=${encodeURIComponent(email)}&page=1&per_page=10`,
      {
        headers: {
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
          apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
        },
      }
    );

    if (!adminRes.ok) {
      return NextResponse.json(
        { error: "Failed to look up user" },
        { status: 500 }
      );
    }

    const { users } = await adminRes.json();
    const user = users?.find(
      (u: { email?: string }) => u.email?.toLowerCase() === email.toLowerCase()
    );

    if (!user) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Auto-confirm the user's email
    const supabase = createServiceClient();
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      user.id,
      { email_confirm: true }
    );

    if (updateError) {
      return NextResponse.json(
        { error: "Failed to confirm user" },
        { status: 500 }
      );
    }

    return NextResponse.json({ confirmed: true });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
