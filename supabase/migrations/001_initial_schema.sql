-- ============================================
-- CapitalInvest Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================

-- ============================================
-- PROFILES TABLE (extends auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('investor', 'asset_manager', 'committee', 'auditor')),
  organization TEXT,
  avatar_url TEXT,
  verified BOOLEAN DEFAULT FALSE,
  kyc_status TEXT DEFAULT 'pending' CHECK (kyc_status IN ('pending', 'in_review', 'verified', 'rejected')),
  reputation_score INTEGER DEFAULT 0,
  reputation_level TEXT DEFAULT 'Bronze',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INVESTMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS investments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  asset_class TEXT NOT NULL CHECK (asset_class IN ('real_estate', 'private_equity', 'infrastructure', 'venture_capital', 'debt', 'renewables', 'tech')),
  sector TEXT NOT NULL,
  region TEXT NOT NULL,
  investment_type TEXT NOT NULL CHECK (investment_type IN ('equity', 'debt', 'token_warrant', 'convertible', 'safe')),
  target_amount DECIMAL(15, 2) NOT NULL,
  current_amount DECIMAL(15, 2) DEFAULT 0,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'pending' CHECK (status IN ('active', 'pending', 'completed', 'cancelled')),
  risk_level TEXT CHECK (risk_level IN ('low', 'moderate', 'high')),
  expected_roi DECIMAL(5, 2),
  actual_roi DECIMAL(5, 2),
  start_date DATE,
  end_date DATE,
  manager_id UUID REFERENCES profiles(id),
  smart_contract_enabled BOOLEAN DEFAULT FALSE,
  blockchain_address TEXT,
  token_standard TEXT,
  impact_metric TEXT,
  impact_value DECIMAL(10, 2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PORTFOLIO_ASSETS TABLE (user investments)
-- ============================================
CREATE TABLE IF NOT EXISTS portfolio_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  investment_id UUID NOT NULL REFERENCES investments(id) ON DELETE CASCADE,
  invested_amount DECIMAL(15, 2) NOT NULL,
  current_value DECIMAL(15, 2) NOT NULL,
  return_percentage DECIMAL(5, 2),
  invested_at TIMESTAMPTZ DEFAULT NOW(),
  token_id TEXT,
  impact_score TEXT,
  impact_metric TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, investment_id)
);

-- ============================================
-- PROPOSALS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investment_id UUID NOT NULL REFERENCES investments(id) ON DELETE CASCADE,
  submitted_by UUID NOT NULL REFERENCES profiles(id),
  status TEXT DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'under_review', 'approved', 'rejected', 'revision_requested')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  deadline TIMESTAMPTZ,
  transaction_hash TEXT,
  token_standard TEXT,

  -- AI Scoring (algorithmic, stored as JSON)
  ai_score_overall INTEGER,
  ai_score_breakdown JSONB,
  ai_confidence DECIMAL(3, 2),
  ai_generated_at TIMESTAMPTZ,
  ai_analysis JSONB,

  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PROPOSAL_REVIEWERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS proposal_reviewers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id),
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed')),
  UNIQUE(proposal_id, user_id)
);

-- ============================================
-- PROPOSAL_VOTES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS proposal_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id),
  vote TEXT NOT NULL CHECK (vote IN ('approve', 'reject', 'abstain')),
  comment TEXT,
  voted_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(proposal_id, user_id)
);

-- ============================================
-- PROPOSAL_COMMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS proposal_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id),
  content TEXT NOT NULL,
  category TEXT DEFAULT 'general' CHECK (category IN ('general', 'risk', 'financial', 'legal')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- KYC_DOCUMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS kyc_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('passport', 'national_id', 'drivers_license', 'selfie', 'proof_of_address')),
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DOCUMENTS TABLE (investment documents)
-- ============================================
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investment_id UUID REFERENCES investments(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('prospectus', 'financial_report', 'legal', 'pitch_deck', 'audit', 'other')),
  file_path TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  hash TEXT,
  uploaded_by UUID REFERENCES profiles(id),
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- AUDIT_TRAIL TABLE (blockchain simulation with hash chain)
-- ============================================
CREATE TABLE IF NOT EXISTS audit_trail (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investment_id UUID REFERENCES investments(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  description TEXT NOT NULL,
  performed_by UUID REFERENCES profiles(id),
  performed_by_name TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW(),

  -- Hash chain for blockchain simulation
  previous_hash TEXT,
  current_hash TEXT NOT NULL,

  -- Simulated blockchain fields
  block_number INTEGER,
  transaction_hash TEXT,

  verified BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'LOGGED' CHECK (status IN ('VERIFIED', 'LOGGED', 'EXECUTED', 'PENDING')),
  metadata JSONB
);

-- ============================================
-- MILESTONES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investment_id UUID NOT NULL REFERENCES investments(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  phase TEXT NOT NULL,
  target_date DATE,
  completed_date DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'delayed')),
  percentage INTEGER DEFAULT 0,
  transaction_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CAPITAL_UTILIZATION TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS capital_utilization (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investment_id UUID NOT NULL REFERENCES investments(id) ON DELETE CASCADE,
  quarter TEXT NOT NULL,
  utilized DECIMAL(15, 2) NOT NULL,
  planned DECIMAL(15, 2) NOT NULL,
  recorded_at DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_kyc_status ON profiles(kyc_status);
CREATE INDEX IF NOT EXISTS idx_investments_status ON investments(status);
CREATE INDEX IF NOT EXISTS idx_investments_manager ON investments(manager_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_assets_user ON portfolio_assets(user_id);
CREATE INDEX IF NOT EXISTS idx_proposals_status ON proposals(status);
CREATE INDEX IF NOT EXISTS idx_proposals_submitted_by ON proposals(submitted_by);
CREATE INDEX IF NOT EXISTS idx_audit_trail_investment ON audit_trail(investment_id);
CREATE INDEX IF NOT EXISTS idx_audit_trail_timestamp ON audit_trail(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_kyc_documents_user ON kyc_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_investment ON documents(investment_id);

-- ============================================
-- TRIGGERS
-- ============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS profiles_updated_at ON profiles;
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS investments_updated_at ON investments;
CREATE TRIGGER investments_updated_at BEFORE UPDATE ON investments
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS proposals_updated_at ON proposals;
CREATE TRIGGER proposals_updated_at BEFORE UPDATE ON proposals
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Hash chain trigger for audit trail
CREATE OR REPLACE FUNCTION generate_audit_hash()
RETURNS TRIGGER AS $$
DECLARE
  prev_hash TEXT;
  block_num INTEGER;
BEGIN
  -- Get the previous hash
  SELECT current_hash, block_number INTO prev_hash, block_num
  FROM audit_trail
  WHERE investment_id = NEW.investment_id
  ORDER BY timestamp DESC, id DESC
  LIMIT 1;

  NEW.previous_hash := COALESCE(prev_hash, '0000000000000000000000000000000000000000000000000000000000000000');
  NEW.block_number := COALESCE(block_num, 0) + 1;

  -- Generate hash from: previous_hash + action + description + timestamp + investment_id
  NEW.current_hash := encode(
    sha256(
      (NEW.previous_hash || NEW.action || NEW.description || NEW.timestamp::TEXT || COALESCE(NEW.investment_id::TEXT, ''))::bytea
    ),
    'hex'
  );

  -- Generate simulated transaction hash
  NEW.transaction_hash := '0x' || substring(NEW.current_hash, 1, 64);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_trail_hash_chain ON audit_trail;
CREATE TRIGGER audit_trail_hash_chain BEFORE INSERT ON audit_trail
FOR EACH ROW EXECUTE FUNCTION generate_audit_hash();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, first_name, last_name, role, organization)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'investor'),
    NEW.raw_user_meta_data->>'organization'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Helper function to increment investment amount
CREATE OR REPLACE FUNCTION increment_investment_amount(investment_id UUID, amount_to_add DECIMAL)
RETURNS void AS $$
BEGIN
  UPDATE investments
  SET current_amount = current_amount + amount_to_add
  WHERE id = investment_id;
END;
$$ LANGUAGE plpgsql;
