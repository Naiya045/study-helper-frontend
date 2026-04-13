import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ChunkResult {
  content: string;
  embedding: number[];
}

function chunkText(text: string, chunkSize = 500, overlap = 50): string[] {
  const words = text.split(/\s+/);
  const chunks: string[] = [];

  for (let i = 0; i < words.length; i += chunkSize - overlap) {
    const chunk = words.slice(i, i + chunkSize).join(" ");
    if (chunk.trim()) {
      chunks.push(chunk);
    }
  }

  return chunks;
}

async function generateEmbedding(text: string): Promise<number[]> {
  const openaiKey = Deno.env.get("OPENAI_API_KEY");

  if (!openaiKey) {
    throw new Error("OPENAI_API_KEY not configured");
  }

  const response = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${openaiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      input: text,
      model: "text-embedding-ada-002",
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.data[0].embedding;
}

function extractTextFromContent(content: string, mimeType: string): string {
  if (mimeType === "text/plain") {
    return content;
  }

  return content;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = req.headers.get("authorization")?.split("Bearer ")[1] || Deno.env.get("SUPABASE_ANON_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: { Authorization: `Bearer ${supabaseKey}` },
      },
    });

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return new Response(
        JSON.stringify({ error: "No file provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const fileName = file.name;
    const fileContent = await file.text();
    const mimeType = file.type;

    const extractedText = extractTextFromContent(fileContent, mimeType);

    const { data: document, error: docError } = await supabase
      .from("documents")
      .insert({
        file_name: fileName,
        extracted_text: extractedText,
        user_id: user.id,
      })
      .select()
      .single();

    if (docError) {
      throw docError;
    }

    const chunks = chunkText(extractedText);
    const processedChunks: ChunkResult[] = [];

    for (const chunk of chunks) {
      try {
        const embedding = await generateEmbedding(chunk);

        const { error: chunkError } = await supabase
          .from("chunks")
          .insert({
            document_id: document.id,
            content: chunk,
            embedding: JSON.stringify(embedding),
          });

        if (chunkError) {
          console.error("Error inserting chunk:", chunkError);
        } else {
          processedChunks.push({ content: chunk, embedding });
        }
      } catch (embedError) {
        console.error("Error generating embedding:", embedError);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        document: {
          id: document.id,
          fileName: document.file_name,
          chunksProcessed: processedChunks.length,
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error processing document:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
