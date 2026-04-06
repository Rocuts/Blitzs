import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Validates that a redirect URL is safe (relative path only).
 * Prevents open redirect vulnerabilities.
 */
function isValidRedirectUrl(url: string | null): url is string {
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

// Define which routes each role can access
const roleRoutePermissions: Record<string, string[]> = {
  investor: ["/investor", "/marketplace", "/opportunities", "/settings", "/support", "/traceability"],
  asset_manager: ["/manager", "/marketplace", "/opportunities", "/settings", "/support", "/traceability"],
  committee: ["/committee", "/marketplace", "/settings", "/support", "/traceability"],
  auditor: ["/auditor", "/marketplace", "/traceability", "/settings", "/support"],
};

// Routes that any authenticated user can access
const sharedRoutes = ["/settings", "/support"];

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
  const isDemoMode = !supabaseUrl || !supabaseKey || supabaseUrl.includes("demo-project");

  let supabase: ReturnType<typeof createServerClient> | null = null;
  if (!isDemoMode) {
    supabase = createServerClient(
      supabaseUrl,
      supabaseKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            supabaseResponse = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      }
    );
  }

  const pathname = request.nextUrl.pathname;

  // In demo mode, allow landing page and auth pages without redirect
  if (isDemoMode && (pathname === "/" || pathname === "/login" || pathname === "/register")) {
    return supabaseResponse;
  }

  let user = null;

  // MOCK AUTH: Bypass Supabase if mock_session cookie exists or demo mode
  if (isDemoMode || request.cookies.has("mock_session")) {
    user = { id: "test-user-id", email: "test@example.com", app_metadata: {}, user_metadata: {}, aud: "authenticated", created_at: new Date().toISOString() };
  } else {
    const { data } = await supabase!.auth.getUser();
    user = data.user;
  }

  // Protected routes - require authentication
  const protectedPaths = [
    "/investor",
    "/committee",
    "/manager",
    "/auditor",
    "/settings",
    "/support",
    "/traceability",
    "/marketplace",
    "/opportunities",
  ];
  const isProtectedPath = protectedPaths.some((path) =>
    pathname.startsWith(path)
  );

  // If protected path and not authenticated, redirect to landing page
  if (isProtectedPath && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // Role-based access control for authenticated users
  if (isProtectedPath && user) {
    // Check if this is a shared route that all authenticated users can access
    const isSharedRoute = sharedRoutes.some((path) => pathname.startsWith(path));

    if (!isSharedRoute) {
      // Fetch user's role from profile
      type ProfileRole = { role: string };
      let profile: ProfileRole | null = null;

      // MOCK AUTH: Return fake profile
      if (isDemoMode || request.cookies.has("mock_session")) {
        profile = { role: "investor" };
      } else {
        const { data } = await supabase!
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();
        profile = data as ProfileRole | null;
      }

      const userRole = profile?.role || "investor";
      const allowedRoutes = roleRoutePermissions[userRole] || [];

      // Check if user has permission for this route
      const hasPermission = allowedRoutes.some((route) => pathname.startsWith(route));

      if (!hasPermission) {
        // Redirect to user's default dashboard
        const dashboardPath = getDashboardPath(userRole);
        return NextResponse.redirect(new URL(dashboardPath, request.url));
      }
    }
  }

  // Auth pages - redirect if already logged in (except /verify which needs auth)
  const authPaths = ["/register", "/login"];
  const isAuthPath = authPaths.some((path) =>
    pathname.startsWith(path)
  );
  const isLandingPage = pathname === "/";
  const isVerifyPath = pathname.startsWith("/verify");

  // Don't redirect authenticated users away from /verify - they need it for KYC
  if ((isAuthPath || isLandingPage) && user && !isVerifyPath) {
    // Get user profile to determine redirect
    type ProfileRole = { role: string };
    let profile: ProfileRole | null = null;
    
    if (isDemoMode || request.cookies.has("mock_session")) {
       profile = { role: "investor" };
    } else {
       const { data } = await supabase!
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
       profile = data as ProfileRole | null;
    }

    // Check for redirect parameter with security validation
    const redirectTo = request.nextUrl.searchParams.get("redirect");
    const userRole = profile?.role || "investor";

    // If there's a valid redirect param and user has access to it, redirect there
    if (isValidRedirectUrl(redirectTo)) {
      const allowedRoutes = roleRoutePermissions[userRole] || [];
      const canAccessRedirect = allowedRoutes.some((route) => redirectTo.startsWith(route)) ||
        sharedRoutes.some((route) => redirectTo.startsWith(route));

      if (canAccessRedirect) {
        return NextResponse.redirect(new URL(redirectTo, request.url));
      }
    }

    // Otherwise redirect to default dashboard
    const dashboardPath = getDashboardPath(userRole);
    return NextResponse.redirect(new URL(dashboardPath, request.url));
  }

  return supabaseResponse;
}

function getDashboardPath(role: string): string {
  const paths: Record<string, string> = {
    investor: "/investor",
    asset_manager: "/manager",
    committee: "/committee",
    auditor: "/auditor",
  };
  return paths[role] || "/investor";
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
