import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface Question {
  text: string;
  difficulty: string;
  type: string;
  correctAnswer: string;
  options?: string[];
  explanation: string;
}

interface GenerateRequest {
  query: string;
  difficulty?: string;
  type?: string;
  count?: number;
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

async function generateQuestions(
  contextChunks: string[],
  difficulty: string,
  type: string,
  count: number
): Promise<{ questions: Question[] } | { error: string }> {
  const openaiKey = Deno.env.get("OPENAI_API_KEY");

  if (!openaiKey) {
    throw new Error("OPENAI_API_KEY not configured");
  }

  const context = contextChunks.join("\n\n");

  const systemPrompt = `You are a strict exam generator. Use ONLY the context delimited by <context> tags.
If the context does not contain enough information to generate the requested question, respond with {"error": "Insufficient material"}.

<context>
${context}
</context>

Generate ${count} ${difficulty} ${type} question(s). Output valid JSON according to this schema:
{
  "questions": [
    {
      "text": "question text",
      "difficulty": "${difficulty}",
      "type": "${type}",
      "correctAnswer": "exact answer string",
      "options": ["A", "B", "C", "D"],
      "explanation": "short justification from context"
    }
  ]
}

Rules:
- For MCQ: provide exactly 4 options, mark the correct one
- For True/False: the statement must be verifiable from the context
- For Short Answer: 1-2 sentences expected
- For Long Answer: 1-2 paragraphs expected
- The correctAnswer and explanation MUST be directly from the provided context
- If you cannot generate a valid question from the context, return {"error": "Insufficient material"}`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${openaiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Generate the questions now.` },
      ],
      temperature: 0.7,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;

  try {
    return JSON.parse(content);
  } catch {
    return { error: "Failed to parse LLM response" };
  }
}

function validateQuestion(question: Question, contextText: string): boolean {
  if (question.type === "mcq") {
    if (!question.options || question.options.length !== 4) {
      return false;
    }
    const answerInContext = contextText.toLowerCase().includes(
      question.correctAnswer.toLowerCase()
    );
    if (!answerInContext) {
      return false;
    }
  }

  if (question.type === "truefalse") {
    const statementInContext = contextText.toLowerCase().includes(
      question.text.toLowerCase().substring(0, 50)
    );
    if (!statementInContext) {
      return false;
    }
  }

  const explanationWords = question.explanation.toLowerCase().split(/\s+/).slice(0, 5).join(" ");
  const explanationInContext = contextText.toLowerCase().includes(explanationWords);

  return explanationInContext;
}

async function createCacheKey(
  query: string,
  difficulty: string,
  type: string,
  count: number,
  chunkIds: string[]
): Promise<string> {
  const data = `${query}_${difficulty}_${type}_${count}_${chunkIds.join("|")}`;
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest("SHA-256", dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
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

    const body: GenerateRequest = await req.json();
    const query = body.query;
    const difficulty = body.difficulty || "medium";
    const type = body.type || "mcq";
    const count = body.count || 1;

    const queryEmbedding = await generateEmbedding(query);

    const { data: similarChunks, error: searchError } = await supabase.rpc(
      "match_chunks",
      {
        query_embedding: JSON.stringify(queryEmbedding),
        match_threshold: 0.5,
        match_count: 5,
      }
    );

    if (searchError) {
      console.error("Search error:", searchError);
      return new Response(
        JSON.stringify({ error: "No relevant content found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!similarChunks || similarChunks.length === 0) {
      return new Response(
        JSON.stringify({ error: "No relevant content found. Please upload study materials first." }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const chunkContents = similarChunks.map((c: any) => c.content);
    const chunkIds = similarChunks.map((c: any) => c.id);

    const cacheKey = await createCacheKey(query, difficulty, type, count, chunkIds);

    const { data: cachedResult } = await supabase
      .from("question_cache")
      .select("response_json")
      .eq("cache_key", cacheKey)
      .eq("user_id", user.id)
      .gte("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
      .maybeSingle();

    if (cachedResult) {
      return new Response(
        JSON.stringify(cachedResult.response_json),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const result = await generateQuestions(chunkContents, difficulty, type, count);

    if ("error" in result) {
      return new Response(
        JSON.stringify({ error: result.error }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const contextText = chunkContents.join(" ");
    const validatedQuestions = result.questions.filter((q) =>
      validateQuestion(q, contextText)
    );

    if (validatedQuestions.length === 0) {
      return new Response(
        JSON.stringify({
          error: "The material does not contain enough information to generate that question. Please upload more relevant content.",
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const finalResult = { questions: validatedQuestions };

    await supabase.from("question_cache").insert({
      cache_key: cacheKey,
      response_json: finalResult,
      user_id: user.id,
    });

    return new Response(
      JSON.stringify(finalResult),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error generating questions:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
