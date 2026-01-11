-- ============================================
-- Fix Overly Permissive RLS Policies
-- Run this after 002_rls_policies.sql
-- ============================================

-- ============================================
-- FIX DOCUMENTS POLICIES
-- Previously: Anyone could view all documents (USING (true))
-- Now: Only authorized users can view documents
-- ============================================

-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Anyone can view documents" ON documents;

-- Investment managers can view their investment documents
DROP POLICY IF EXISTS "Managers can view investment documents" ON documents;
CREATE POLICY "Managers can view investment documents"
ON documents FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM investments
    WHERE id = documents.investment_id
    AND manager_id = auth.uid()
  )
);

-- Portfolio investors can view documents for investments they own
DROP POLICY IF EXISTS "Investors can view portfolio investment documents" ON documents;
CREATE POLICY "Investors can view portfolio investment documents"
ON documents FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM portfolio_assets pa
    JOIN investments i ON pa.investment_id = i.id
    WHERE i.id = documents.investment_id
    AND pa.user_id = auth.uid()
  )
);

-- Committee and auditors can view all documents for review
DROP POLICY IF EXISTS "Reviewers can view all documents" ON documents;
CREATE POLICY "Reviewers can view all documents"
ON documents FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('committee', 'auditor')
  )
);

-- Document uploader can view their own uploads
DROP POLICY IF EXISTS "Uploaders can view own documents" ON documents;
CREATE POLICY "Uploaders can view own documents"
ON documents FOR SELECT
USING (uploaded_by = auth.uid());

-- Document uploader can delete their own uploads
DROP POLICY IF EXISTS "Uploaders can delete own documents" ON documents;
CREATE POLICY "Uploaders can delete own documents"
ON documents FOR DELETE
USING (uploaded_by = auth.uid());

-- ============================================
-- FIX MILESTONES POLICIES
-- Previously: Anyone could view all milestones (USING (true))
-- Now: Only authorized users can view milestones
-- ============================================

-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Anyone can view milestones" ON milestones;

-- Investment managers can view milestones for their investments
DROP POLICY IF EXISTS "Managers can view investment milestones" ON milestones;
CREATE POLICY "Managers can view investment milestones"
ON milestones FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM investments
    WHERE id = milestones.investment_id
    AND manager_id = auth.uid()
  )
);

-- Portfolio investors can view milestones for investments they own
DROP POLICY IF EXISTS "Investors can view portfolio milestones" ON milestones;
CREATE POLICY "Investors can view portfolio milestones"
ON milestones FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM portfolio_assets pa
    WHERE pa.investment_id = milestones.investment_id
    AND pa.user_id = auth.uid()
  )
);

-- Committee and auditors can view all milestones for oversight
DROP POLICY IF EXISTS "Reviewers can view all milestones" ON milestones;
CREATE POLICY "Reviewers can view all milestones"
ON milestones FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('committee', 'auditor')
  )
);

-- ============================================
-- FIX CAPITAL_UTILIZATION POLICIES
-- Previously: Anyone could view all capital utilization (USING (true))
-- Now: Only authorized users can view utilization data
-- ============================================

-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Anyone can view capital utilization" ON capital_utilization;

-- Investment managers can view utilization for their investments
DROP POLICY IF EXISTS "Managers can view investment utilization" ON capital_utilization;
CREATE POLICY "Managers can view investment utilization"
ON capital_utilization FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM investments
    WHERE id = capital_utilization.investment_id
    AND manager_id = auth.uid()
  )
);

-- Portfolio investors can view utilization for investments they own
DROP POLICY IF EXISTS "Investors can view portfolio utilization" ON capital_utilization;
CREATE POLICY "Investors can view portfolio utilization"
ON capital_utilization FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM portfolio_assets pa
    WHERE pa.investment_id = capital_utilization.investment_id
    AND pa.user_id = auth.uid()
  )
);

-- Committee and auditors can view all utilization for oversight
DROP POLICY IF EXISTS "Reviewers can view all utilization" ON capital_utilization;
CREATE POLICY "Reviewers can view all utilization"
ON capital_utilization FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('committee', 'auditor')
  )
);

-- ============================================
-- ADDITIONAL SECURITY: PROPOSALS SELECT POLICY
-- Allow users to view proposals for investments they submitted
-- ============================================

DROP POLICY IF EXISTS "Submitters can view own proposals" ON proposals;
CREATE POLICY "Submitters can view own proposals"
ON proposals FOR SELECT
USING (submitted_by = auth.uid());

-- ============================================
-- GRANT STATEMENTS
-- Ensure service role has full access for server-side operations
-- ============================================

-- These are typically handled by Supabase automatically,
-- but explicitly stated for clarity

COMMENT ON POLICY "Managers can view investment documents" ON documents IS
  'Allows investment managers to view documents for their managed investments';

COMMENT ON POLICY "Reviewers can view all documents" ON documents IS
  'Allows committee and auditors to view all documents for compliance review';

COMMENT ON POLICY "Managers can view investment milestones" ON milestones IS
  'Allows investment managers to view milestones for their managed investments';

COMMENT ON POLICY "Reviewers can view all milestones" ON milestones IS
  'Allows committee and auditors to view all milestones for oversight';

COMMENT ON POLICY "Managers can view investment utilization" ON capital_utilization IS
  'Allows investment managers to view capital utilization for their managed investments';

COMMENT ON POLICY "Reviewers can view all utilization" ON capital_utilization IS
  'Allows committee and auditors to view all capital utilization for compliance';
