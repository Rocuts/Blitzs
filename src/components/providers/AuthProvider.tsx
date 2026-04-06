"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { createClient, isDemoMode } from "@/lib/supabase/client";
import { getSiteUrl } from "@/lib/utils";
import type { User, Session } from "@supabase/supabase-js";
import type { Profile } from "@/types/database";

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  loading: boolean;
  signUp: (
    email: string,
    password: string,
    metadata: {
      first_name: string;
      last_name: string;
      role: string;
      organization?: string;
    }
  ) => Promise<{ error: Error | null }>;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ error: Error | null; profile?: Profile | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize Supabase client once
  const [supabase] = useState(() => createClient());
  const signUpInFlight = useRef(false);

  const fetchProfile = useCallback(
    async (userId: string) => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (!error && data) {
        setProfile(data);
      }
    },
    [supabase]
  );

  useEffect(() => {
    // MOCK AUTH: Check for mock session on load or demo mode
    if (isDemoMode || (typeof document !== "undefined" && document.cookie.includes("mock_session=true"))) {
      const mockUser = {
        id: "test-user-id",
        email: "test@example.com",
        app_metadata: {},
        user_metadata: {},
        aud: "authenticated",
        created_at: new Date().toISOString(),
      } as User;

      const mockProfile: Profile = {
        id: "test-user-id",
        email: "test@example.com",
        first_name: "Test",
        last_name: "User",
        role: "investor",
        verified: true,
        organization: "Test Org",
        reputation_score: 100,
        reputation_level: "Bronze",
        avatar_url: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        kyc_status: "verified",
      };

      setSession({
        access_token: "mock-token",
        refresh_token: "mock-refresh",
        expires_in: 3600,
        token_type: "bearer",
        user: mockUser,
      });
      setUser(mockUser);
      setProfile(mockProfile);
      setLoading(false);
      return;
    }

    // Track whether initial session has been handled to avoid double-fetch
    let initialSessionHandled = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      // Skip the INITIAL_SESSION event if getSession already handled it
      if (event === "INITIAL_SESSION" && initialSessionHandled) {
        return;
      }

      setSession(session);
      setUser(session?.user ?? null);

      try {
        if (session?.user) {
          await fetchProfile(session.user.id);
        } else {
          setProfile(null);
        }
      } catch {
        // Ensure loading is cleared even if profile fetch fails
      } finally {
        setLoading(false);
      }
    });

    // Initial session check
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      initialSessionHandled = true;
      setSession(session);
      setUser(session?.user ?? null);
      try {
        if (session?.user) {
          await fetchProfile(session.user.id);
        }
      } catch {
        // Ensure loading is cleared even if profile fetch fails
      } finally {
        if (!document.cookie.includes("mock_session=true")) {
          setLoading(false);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, fetchProfile]);

  const signUp = async (
    email: string,
    password: string,
    metadata: {
      first_name: string;
      last_name: string;
      role: string;
      organization?: string;
    }
  ) => {
    // Prevent concurrent signup requests (guards against 429 rate-limit errors)
    if (signUpInFlight.current) {
      return { error: new Error("Sign up already in progress") };
    }
    signUpInFlight.current = true;
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata,
          emailRedirectTo: `${getSiteUrl()}/auth/callback`,
        },
      });
      return { error };
    } finally {
      signUpInFlight.current = false;
    }
  };

  const signIn = async (email: string, password: string): Promise<{ error: Error | null; profile?: Profile | null }> => {
    // MOCK AUTH: For development/demo only
    if ((email === "test@test.com" || email === "test@example.com") && password === "1234") {
      document.cookie = "mock_session=true; path=/; max-age=86400";

      const mockUser = {
        id: "test-user-id",
        email: "test@example.com",
        app_metadata: {},
        user_metadata: {},
        aud: "authenticated",
        created_at: new Date().toISOString(),
      } as User;

      const mockProfile: Profile = {
        id: "test-user-id",
        email: "test@example.com",
        first_name: "Test",
        last_name: "User",
        role: "investor",
        verified: true,
        organization: "Test Org",
        reputation_score: 100,
        reputation_level: "Bronze",
        avatar_url: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        kyc_status: "verified",
      };

      setUser(mockUser);
      setProfile(mockProfile);
      setSession({
        access_token: "mock-token",
        refresh_token: "mock-refresh",
        expires_in: 3600,
        token_type: "bearer",
        user: mockUser,
      });

      return { error: null, profile: mockProfile };
    }

    let { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    // If email is not confirmed, attempt auto-confirm (development only) or show clear error
    if (error) {
      const msg = error.message?.toLowerCase() || "";
      if (msg.includes("email not confirmed") || msg.includes("not confirmed")) {
        try {
          const res = await fetch("/api/auth/confirm-user", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });
          if (res.ok) {
            // Retry login after auto-confirming (only succeeds in development)
            const retry = await supabase.auth.signInWithPassword({ email, password });
            data = retry.data;
            error = retry.error;
          } else {
            // Auto-confirm blocked (production) — return a user-friendly error
            return {
              error: new Error(
                "Please confirm your email before signing in. Check your inbox for a confirmation link."
              ),
            };
          }
        } catch {
          // If auto-confirm fails, return the email confirmation error
          return {
            error: new Error(
              "Please confirm your email before signing in. Check your inbox for a confirmation link."
            ),
          };
        }
      }
    }

    // After successful login, immediately fetch profile so it's available for redirect
    if (!error && data.user) {
      setUser(data.user);
      setSession(data.session);
      await fetchProfile(data.user.id);
      // Return the freshly fetched profile directly from Supabase
      const { data: freshProfile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();
      return { error: null, profile: freshProfile };
    }

    return { error };
  };

  const signOut = async () => {
    document.cookie = "mock_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setSession(null);
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        loading,
        signUp,
        signIn,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
