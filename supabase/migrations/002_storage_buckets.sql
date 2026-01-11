-- ============================================
-- BLITZS Storage Buckets
-- Run this in your Supabase SQL Editor
-- ============================================

-- Create KYC documents bucket (private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'kyc-documents',
  'kyc-documents',
  false,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- Create investment documents bucket (private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'investment-documents',
  'investment-documents',
  false,
  26214400, -- 25MB limit
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- STORAGE POLICIES
-- ============================================

-- KYC Documents: Users can upload their own documents
CREATE POLICY "Users can upload their own KYC documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'kyc-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- KYC Documents: Users can view their own documents
CREATE POLICY "Users can view their own KYC documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'kyc-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- KYC Documents: Users can delete their own documents
CREATE POLICY "Users can delete their own KYC documents"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'kyc-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- KYC Documents: Committee/Auditors can view all KYC documents
CREATE POLICY "Committee and Auditors can view all KYC documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'kyc-documents' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('committee', 'auditor')
  )
);

-- Investment Documents: Authenticated users can upload
CREATE POLICY "Authenticated users can upload investment documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'investment-documents');

-- Investment Documents: Authenticated users can view
CREATE POLICY "Authenticated users can view investment documents"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'investment-documents');

-- Investment Documents: Uploaders can delete their own documents
CREATE POLICY "Users can delete their own investment documents"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'investment-documents' AND
  owner = auth.uid()
);
