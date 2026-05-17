import { getGeminiModel } from "@/lib/gemini";

type GroqChatCompletion = {
  choices?: {
    message?: {
      content?: string;
    };
  }[];
};

// 한자(CJK 통합 한자, U+4E00–U+9FFF) 포함 여부 검사
function hasCjkCharacters(text: string): boolean {
  return /[\u4E00-\u9FFF\u3400-\u4DBF]/.test(text);
}

function parseJsonResponse<T>(text: string): T {
  try {
    return JSON.parse(text) as T;
  } catch {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("AI 응답에서 JSON을 찾지 못했습니다.");
    }
    return JSON.parse(jsonMatch[0]) as T;
  }
}

const GROQ_SYSTEM_PROMPT =
  "You are an educational assistant for Korean students. " +
  "CRITICAL: Every single text string in your JSON response MUST use only Korean Hangul (한글), numbers, and standard punctuation. " +
  "NEVER use Chinese characters (汉字/漢字) or Japanese kanji — not even one character. " +
  "Write ALL academic and scientific terms in Korean Hangul pronunciation: " +
  "'도함수'(derivative), '극값'(extremum), '변곡점'(inflection point), '임계점'(critical point), " +
  "'급수'(series), '수렴'(convergence), '미분'(differentiation), '적분'(integration). " +
  "Return only valid JSON. Do not use Markdown code fences.";

async function callGroq<T>(prompt: string): Promise<T> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY가 설정되지 않았습니다.");

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: GROQ_SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error ${response.status}: ${errorText}`);
  }

  const data = (await response.json()) as GroqChatCompletion;
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("Groq API 응답이 비어 있습니다.");

  return parseJsonResponse<T>(content);
}

async function generateWithGroq<T>(prompt: string): Promise<T> {
  const result = await callGroq<T>(prompt);
  const firstResultHasCjk = hasCjkCharacters(JSON.stringify(result));

  // 한자가 포함된 경우 한 번 재시도
  if (firstResultHasCjk) {
    console.warn("[AI] 한자 포함 응답 감지 — 재시도");
    return callGroq<T>(
      prompt +
        "\n\n[중요] 위 응답에 한자가 포함되어 있었습니다. 이번에는 반드시 한글(한국어)만 사용하세요. 한자는 단 한 글자도 사용하지 마세요."
    );
  }

  return result;
}

async function generateWithGemini<T>(prompt: string): Promise<T> {
  const model = getGeminiModel();
  const result = await model.generateContent(prompt);
  return parseJsonResponse<T>(result.response.text());
}

export async function generateJson<T>(prompt: string): Promise<T> {
  const provider = process.env.AI_PROVIDER ?? (process.env.GROQ_API_KEY ? "groq" : "gemini");

  if (provider === "groq") {
    return generateWithGroq<T>(prompt);
  }

  return generateWithGemini<T>(prompt);
}
