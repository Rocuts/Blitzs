# Investigation: Supabase Email Confirmation Setup

**Date:** 2026-03-08
**Scope:** Deep analysis of email confirmation implementation vs. official Supabase documentation

---

## Current Flow

```
1. User registers → signUp() with emailRedirectTo: /auth/callback
2. Supabase sends confirmation email with a code
3. User clicks link → /auth/callback?code=<code>
4. Callback calls exchangeCodeForSession(code)
5. Redirects to /verify (KYC page)
```

**Critical bypass:** If user logs in before confirming email, AuthProvider.signIn() catches "email not confirmed" error and auto-confirms via /api/auth/confirm-user — effectively bypassing email verification entirely.

---

## Issues Found

### 1. CRITICAL: Auto-Confirm Bypass Defeats Email Verification

**Files:** `src/components/providers/AuthProvider.tsx:251-268`, `src/app/api/auth/confirm-user/route.ts`

The signIn flow auto-confirms unverified emails using the service role key:
- User registers with ANY email (even one they don't own)
- Immediately logs in → system auto-confirms
- Email ownership is NEVER verified

**Official docs:** Email confirmation exists to prove the user owns the email. Bypassing it removes this security guarantee.

**Fix:** Remove the auto-confirm endpoint or restrict to `NODE_ENV === 'development'` only.

### 2. CRITICAL: Uses `exchangeCodeForSession` Instead of Recommended `verifyOtp` (PKCE)

**File:** `src/app/auth/callback/route.ts:49`

Current:
```typescript
await supabase.auth.exchangeCodeForSession(code);
```

Official recommendation for Next.js App Router (PKCE flow):
```typescript
await supabase.auth.verifyOtp({ token_hash, type: 'signup' });
```

The PKCE flow with `verifyOtp` is more secure — uses one-time token hashes instead of full session codes in URLs.

### 3. HIGH: Email Templates Likely Not Configured for PKCE

For PKCE flow, Supabase email templates must be customized in the Dashboard:

Default template uses: `{{ .ConfirmationURL }}`
PKCE requires: `{{ .RedirectTo }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup`

Without this, the email links won't contain the right parameters for `verifyOtp`.

### 4. HIGH: Consider `getClaims()` Over `getUser()` in Middleware

**File:** `src/middleware.ts:72`

Current code uses `getUser()` which makes a network request on every middleware invocation. Official docs recommend `getClaims()` for latest `@supabase/ssr` — validates JWT signatures locally without network overhead.

### 5. MEDIUM: Redirect URLs May Not Be Whitelisted

Any URL passed via `emailRedirectTo` MUST be registered in the Supabase Dashboard under Authentication > URL Configuration > Redirect URLs.

Required entries:
- `http://localhost:3000/auth/callback` (development)
- `https://your-production-domain.com/auth/callback` (production)
- `https://*-your-team.vercel.app/auth/callback` (Vercel previews)

### 6. MEDIUM: `getSiteUrl()` Duplicated Across Files

**Files:** `src/services/auth.ts:19-37` and `src/components/providers/AuthProvider.tsx:20-31`

Same function defined independently — maintenance risk. Should be extracted to `src/lib/utils.ts`.

### 7. MEDIUM: Rate Limiting Not Accounted For

Built-in Supabase email service is limited to 2 emails per hour. The resend button on registration has no rate-limit awareness.

**Fix:** Configure custom SMTP (SendGrid, Resend, AWS SES) for production. Add UI feedback about rate limits.

### 8. LOW: `resend()` Missing `emailRedirectTo`

**File:** `src/services/auth.ts:249-265`

`supabase.auth.resend()` is called without `emailRedirectTo` option. Resent emails will use the default Site URL instead of including `/auth/callback`.

### 9. LOW: Password Reset Redirect Points to Non-Existent Route

**File:** `src/services/auth.ts:276-277`

`redirectTo: ${getSiteUrl()}/auth/reset-password` — no such route handler exists. The callback should be extended or a new handler created.

---

## Recommendations Priority

| Priority | Action |
|----------|--------|
| P0 | Remove or environment-gate the auto-confirm bypass |
| P0 | Migrate auth callback to PKCE flow with `verifyOtp` |
| P1 | Update email templates in Supabase Dashboard for PKCE |
| P1 | Whitelist all redirect URLs in Supabase Dashboard |
| P2 | Configure custom SMTP for production |
| P2 | Extract shared `getSiteUrl()` to utility |
| P3 | Add `emailRedirectTo` to `resend()` call |
| P3 | Implement password reset route handler |

---

## References

- [Supabase Email Auth Guide](https://supabase.com/docs/guides/auth/auth-email)
- [Supabase Next.js SSR Guide](https://supabase.com/docs/guides/auth/server-side/nextjs)
- [Supabase Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
- [Supabase signUp API Reference](https://supabase.com/docs/reference/javascript/auth-signup)
