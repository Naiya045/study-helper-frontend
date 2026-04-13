/*
  # Study Helper Chat System Database Schema

  1. New Tables
    - `documents`
      - `id` (uuid, primary key)
      - `file_name` (text)
      - `uploaded_at` (timestamptz)
      - `extracted_text` (text)
      - `user_id` (uuid, references auth.users)
    
    - `chunks`
      - `id` (uuid, primary key)
      - `document_id` (uuid, references documents)
      - `content` (text)
      - `embedding` (vector(1536))
      - `created_at` (timestamptz)
    
    - `syllabi`
      - `id` (uuid, primary key)
      - `course_name` (text)
      - `structure` (jsonb)
      - `user_id` (uuid, references auth.users)
      - `created_at` (timestamptz)
    
    - `question_cache`
      - `id` (uuid, primary key)
      - `cache_key` (text, unique)
      - `response_json` (jsonb)
      - `created_at` (timestamptz)
      - `user_id` (uuid, references auth.users)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name text NOT NULL,
  uploaded_at timestamptz DEFAULT now(),
  extracted_text text NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own documents"
  ON documents FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own documents"
  ON documents FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents"
  ON documents FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create chunks table
CREATE TABLE IF NOT EXISTS chunks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid REFERENCES documents(id) ON DELETE CASCADE,
  content text NOT NULL,
  embedding vector(1536),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chunks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own chunks"
  ON chunks FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = chunks.document_id
      AND documents.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own chunks"
  ON chunks FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = chunks.document_id
      AND documents.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own chunks"
  ON chunks FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = chunks.document_id
      AND documents.user_id = auth.uid()
    )
  );

-- Create syllabi table
CREATE TABLE IF NOT EXISTS syllabi (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_name text NOT NULL,
  structure jsonb NOT NULL DEFAULT '{}',
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE syllabi ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own syllabi"
  ON syllabi FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own syllabi"
  ON syllabi FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own syllabi"
  ON syllabi FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own syllabi"
  ON syllabi FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create question_cache table
CREATE TABLE IF NOT EXISTS question_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cache_key text UNIQUE NOT NULL,
  response_json jsonb NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE question_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own cache"
  ON question_cache FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cache"
  ON question_cache FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create index for vector similarity search
CREATE INDEX IF NOT EXISTS chunks_embedding_idx ON chunks USING ivfflat (embedding vector_cosine_ops);

-- Create index for cache lookup
CREATE INDEX IF NOT EXISTS question_cache_key_idx ON question_cache(cache_key);

-- Create index for document lookup
CREATE INDEX IF NOT EXISTS chunks_document_id_idx ON chunks(document_id);