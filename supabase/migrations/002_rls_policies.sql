-- ============================================
-- Row Level Security (RLS) Policies
-- Run this after 001_initial_schema.sql
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposal_reviewers ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposal_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposal_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_trail ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE capital_utilization ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PROFILES POLICIES
-- ============================================
-- Users can read their own profile
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
CREATE POLICY "Users can read own profile"
ON profiles FOR SELECT
USING (auth.uid() = id);

-- Users can update their own profile
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id);

-- Committee and auditors can view all profiles
DROP POLICY IF EXISTS "Committee can view all profiles" ON profiles;
CREATE POLICY "Committee can view all profiles"
ON profiles FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('committee', 'auditor')
  )
);

-- ============================================
-- INVESTMENTS POLICIES
-- ============================================
-- Everyone can read active investments (marketplace)
DROP POLICY IF EXISTS "Anyone can view active investments" ON investments;
CREATE POLICY "Anyone can view active investments"
ON investments FOR SELECT
USING (status IN ('active', 'completed') OR manager_id = auth.uid());

-- Asset managers can create investments
DROP POLICY IF EXISTS "Managers can create investments" ON investments;
CREATE POLICY "Managers can create investments"
ON investments FOR INSERT
WITH CHECK (manager_id = auth.uid());

-- Asset managers can update their own investments
DROP POLICY IF EXISTS "Managers can update own investments" ON investments;
CREATE POLICY "Managers can update own investments"
ON investments FOR UPDATE
USING (manager_id = auth.uid());

-- Committee can view all investments
DROP POLICY IF EXISTS "Committee can view all investments" ON investments;
CREATE POLICY "Committee can view all investments"
ON investments FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'committee'
  )
);

-- ============================================
-- PORTFOLIO_ASSETS POLICIES
-- ============================================
-- Users can only see their own portfolio
DROP POLICY IF EXISTS "Users can view own portfolio" ON portfolio_assets;
CREATE POLICY "Users can view own portfolio"
ON portfolio_assets FOR SELECT
USING (user_id = auth.uid());

-- Users can insert into their own portfolio
DROP POLICY IF EXISTS "Users can add to portfolio" ON portfolio_assets;
CREATE POLICY "Users can add to portfolio"
ON portfolio_assets FOR INSERT
WITH CHECK (user_id = auth.uid());

-- Users can update their own portfolio assets
DROP POLICY IF EXISTS "Users can update own portfolio" ON portfolio_assets;
CREATE POLICY "Users can update own portfolio"
ON portfolio_assets FOR UPDATE
USING (user_id = auth.uid());

-- ============================================
-- PROPOSALS POLICIES
-- ============================================
-- Submitters can view their own proposals
DROP POLICY IF EXISTS "Submitters can view own proposals" ON proposals;
CREATE POLICY "Submitters can view own proposals"
ON proposals FOR SELECT
USING (submitted_by = auth.uid());

-- Committee can view all proposals
DROP POLICY IF EXISTS "Committee can view all proposals" ON proposals;
CREATE POLICY "Committee can view all proposals"
ON proposals FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'committee'
  )
);

-- Committee can update proposals
DROP POLICY IF EXISTS "Committee can update proposals" ON proposals;
CREATE POLICY "Committee can update proposals"
ON proposals FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'committee'
  )
);

-- Users can create proposals for their investments
DROP POLICY IF EXISTS "Users can create proposals" ON proposals;
CREATE POLICY "Users can create proposals"
ON proposals FOR INSERT
WITH CHECK (submitted_by = auth.uid());

-- ============================================
-- PROPOSAL_REVIEWERS POLICIES
-- ============================================
DROP POLICY IF EXISTS "Reviewers can view assignments" ON proposal_reviewers;
CREATE POLICY "Reviewers can view assignments"
ON proposal_reviewers FOR SELECT
USING (user_id = auth.uid() OR EXISTS (
  SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'committee'
));

DROP POLICY IF EXISTS "Committee can assign reviewers" ON proposal_reviewers;
CREATE POLICY "Committee can assign reviewers"
ON proposal_reviewers FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'committee'
  )
);

-- ============================================
-- PROPOSAL_VOTES POLICIES
-- ============================================
DROP POLICY IF EXISTS "Users can view votes" ON proposal_votes;
CREATE POLICY "Users can view votes"
ON proposal_votes FOR SELECT
USING (true); -- Votes are public for transparency

DROP POLICY IF EXISTS "Committee can vote" ON proposal_votes;
CREATE POLICY "Committee can vote"
ON proposal_votes FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'committee'
  )
);

DROP POLICY IF EXISTS "Committee can update votes" ON proposal_votes;
CREATE POLICY "Committee can update votes"
ON proposal_votes FOR UPDATE
USING (user_id = auth.uid());

-- ============================================
-- PROPOSAL_COMMENTS POLICIES
-- ============================================
DROP POLICY IF EXISTS "Users can view comments" ON proposal_comments;
CREATE POLICY "Users can view comments"
ON proposal_comments FOR SELECT
USING (true); -- Comments are public

DROP POLICY IF EXISTS "Authenticated users can comment" ON proposal_comments;
CREATE POLICY "Authenticated users can comment"
ON proposal_comments FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Users can update own comments" ON proposal_comments;
CREATE POLICY "Users can update own comments"
ON proposal_comments FOR UPDATE
USING (user_id = auth.uid());

-- ============================================
-- KYC_DOCUMENTS POLICIES
-- ============================================
-- Users can view and upload their own KYC documents
DROP POLICY IF EXISTS "Users can manage own KYC docs" ON kyc_documents;
CREATE POLICY "Users can manage own KYC docs"
ON kyc_documents FOR ALL
USING (user_id = auth.uid());

-- Committee can view KYC docs for review
DROP POLICY IF EXISTS "Reviewers can view KYC docs" ON kyc_documents;
CREATE POLICY "Reviewers can view KYC docs"
ON kyc_documents FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('committee', 'auditor')
  )
);

-- Committee can update KYC status
DROP POLICY IF EXISTS "Reviewers can update KYC status" ON kyc_documents;
CREATE POLICY "Reviewers can update KYC status"
ON kyc_documents FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'committee'
  )
);

-- ============================================
-- DOCUMENTS POLICIES
-- ============================================
DROP POLICY IF EXISTS "Anyone can view documents" ON documents;
CREATE POLICY "Anyone can view documents"
ON documents FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Users can upload documents" ON documents;
CREATE POLICY "Users can upload documents"
ON documents FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================
-- AUDIT_TRAIL POLICIES
-- ============================================
-- Auditors have read access to all audit trails
DROP POLICY IF EXISTS "Auditors can view audit trail" ON audit_trail;
CREATE POLICY "Auditors can view audit trail"
ON audit_trail FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'auditor'
  )
);

-- Users can view audit trail for their investments
DROP POLICY IF EXISTS "Users can view own investment audit trail" ON audit_trail;
CREATE POLICY "Users can view own investment audit trail"
ON audit_trail FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM portfolio_assets pa
    WHERE pa.user_id = auth.uid()
    AND pa.investment_id = audit_trail.investment_id
  )
);

-- Managers can view audit trail for their investments
DROP POLICY IF EXISTS "Managers can view managed investment audit trail" ON audit_trail;
CREATE POLICY "Managers can view managed investment audit trail"
ON audit_trail FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM investments i
    WHERE i.manager_id = auth.uid()
    AND i.id = audit_trail.investment_id
  )
);

-- Authenticated users can create audit entries
DROP POLICY IF EXISTS "Authenticated users can create audit entries" ON audit_trail;
CREATE POLICY "Authenticated users can create audit entries"
ON audit_trail FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================
-- MILESTONES POLICIES
-- ============================================
DROP POLICY IF EXISTS "Anyone can view milestones" ON milestones;
CREATE POLICY "Anyone can view milestones"
ON milestones FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Managers can manage milestones" ON milestones;
CREATE POLICY "Managers can manage milestones"
ON milestones FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM investments
    WHERE id = milestones.investment_id
    AND manager_id = auth.uid()
  )
);

-- ============================================
-- CAPITAL_UTILIZATION POLICIES
-- ============================================
DROP POLICY IF EXISTS "Anyone can view capital utilization" ON capital_utilization;
CREATE POLICY "Anyone can view capital utilization"
ON capital_utilization FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Managers can record utilization" ON capital_utilization;
CREATE POLICY "Managers can record utilization"
ON capital_utilization FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM investments
    WHERE id = capital_utilization.investment_id
    AND manager_id = auth.uid()
  )
);
