/*
  # Create Vector Similarity Search Function

  1. New Functions
    - `match_chunks` - Performs cosine similarity search on chunk embeddings
      - Returns top N most similar chunks based on query embedding
      - Filters by similarity threshold
      - Orders by similarity score descending
*/

CREATE OR REPLACE FUNCTION match_chunks(
  query_embedding text,
  match_threshold float DEFAULT 0.5,
  match_count int DEFAULT 5
)
RETURNS TABLE (
  id uuid,
  document_id uuid,
  content text,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    chunks.id,
    chunks.document_id,
    chunks.content,
    1 - (chunks.embedding <=> query_embedding::vector) AS similarity
  FROM chunks
  WHERE 1 - (chunks.embedding <=> query_embedding::vector) > match_threshold
  ORDER BY chunks.embedding <=> query_embedding::vector
  LIMIT match_count;
END;
$$;
