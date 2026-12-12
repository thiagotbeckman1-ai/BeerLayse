import { BeerAnalysisSchema, type BeerAnalysis } from './schema';
import { SYSTEM_PROMPT, USER_PROMPT } from './prompts';

export class AIError extends Error {
  constructor(message: string, public status = 502) {
    super(message);
  }
}

function parseDataUrl(dataUrl: string) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(dataUrl);
  if (!m) throw new AIError('Formato de imagem inválido. Use JPEG, PNG ou WebP.', 400);
  return { mime: m[1], base64: m[2] };
}

async function callOpenAI(dataUrl: string): Promise<string> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new AIError('OPENAI_API_KEY não configurada.', 500);

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o',
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            { type: 'text', text: USER_PROMPT },
            { type: 'image_url', image_url: { url: dataUrl, detail: 'high' } },
          ],
        },
      ],
    }),
  });
  if (!res.ok) throw new AIError(`Falha na API da OpenAI (${res.status}).`);
  const json = await res.json();
  return json.choices?.[0]?.message?.content ?? '';
}

async function callGemini(dataUrl: string): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new AIError('GEMINI_API_KEY não configurada.', 500);
  const { mime, base64 } = parseDataUrl(dataUrl);
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [
          {
            role: 'user',
            parts: [{ text: USER_PROMPT }, { inlineData: { mimeType: mime, data: base64 } }],
          },
        ],
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
      }),
    },
  );
  if (!res.ok) throw new AIError(`Falha na API do Gemini (${res.status}).`);
  const json = await res.json();
  return json.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
}

function extractJson(raw: string): unknown {
  const cleaned = raw.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
    throw new AIError('A IA retornou uma resposta fora do formato esperado.');
  }
}

export async function analyzeBeerImage(dataUrl: string): Promise<BeerAnalysis> {
  parseDataUrl(dataUrl); // valida antes de gastar chamada
  const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase();
  const raw = provider === 'gemini' ? await callGemini(dataUrl) : await callOpenAI(dataUrl);

  let parsed: unknown;
  try {
    parsed = extractJson(raw);
  } catch (e) {
    if (e instanceof AIError) throw e;
    throw new AIError('Não foi possível interpretar a resposta da IA.');
  }
  const result = BeerAnalysisSchema.safeParse(parsed);
  if (!result.success) throw new AIError('A resposta da IA veio incompleta. Tente outra foto.');
  return result.data;
}
