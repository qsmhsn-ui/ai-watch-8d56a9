// Tiny AI helper used by backend agents. Prefers free/low-cost providers, falls back gracefully.
// Designed to work without any API key by returning the `fallback` string the caller provides.

export type GenerateTextOpts = {
  prompt: string;
  system?: string;
  maxTokens?: number;
  temperature?: number;
  fallback: string;
};

export async function generateText(opts: GenerateTextOpts): Promise<{ text: string; provider: string }> {
  const order = (process.env.AI_PROVIDER_ORDER ?? "openrouter,hf,openai").split(",").map((s) => s.trim().toLowerCase());
  for (const provider of order) {
    try {
      if (provider === "openrouter" && process.env.OPENROUTER_API_KEY) {
        const text = await callOpenRouter(opts);
        if (text) return { text, provider };
      }
      if (provider === "hf" && process.env.HF_TOKEN) {
        const text = await callHuggingFace(opts);
        if (text) return { text, provider };
      }
      if (provider === "openai" && process.env.OPENAI_API_KEY) {
        const text = await callOpenAI(opts);
        if (text) return { text, provider };
      }
    } catch {
      // try next provider
    }
  }
  return { text: opts.fallback, provider: "fallback" };
}

export async function generateJson<T>(opts: GenerateTextOpts & { fallback: T }): Promise<{ value: T; provider: string }> {
  const result = await generateText({ ...opts, fallback: JSON.stringify(opts.fallback) });
  try {
    return { value: JSON.parse(result.text) as T, provider: result.provider };
  } catch {
    return { value: opts.fallback, provider: "fallback" };
  }
}

async function callOpenRouter(opts: GenerateTextOpts): Promise<string | null> {
  const model = process.env.OPENROUTER_MODEL ?? "openrouter/auto";
  const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`},
    body: JSON.stringify({
      model,
      max_tokens: opts.maxTokens ?? 1024,
      temperature: opts.temperature ?? 0.7,
      messages: [
        ...(opts.system ? [{ role: "system", content: opts.system }] : []),
        { role: "user", content: opts.prompt }]})});
  if (!r.ok) return null;
  const j = await r.json() as any;
  return j?.choices?.[0]?.message?.content ?? null;
}

async function callHuggingFace(opts: GenerateTextOpts): Promise<string | null> {
  const model = process.env.HF_MODEL ?? "meta-llama/Llama-3.1-8B-Instruct";
  const r = await fetch(`https://router.huggingface.co/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.HF_TOKEN}`},
    body: JSON.stringify({
      model,
      max_tokens: opts.maxTokens ?? 1024,
      temperature: opts.temperature ?? 0.7,
      messages: [
        ...(opts.system ? [{ role: "system", content: opts.system }] : []),
        { role: "user", content: opts.prompt }]})});
  if (!r.ok) return null;
  const j = await r.json() as any;
  return j?.choices?.[0]?.message?.content ?? null;
}

async function callOpenAI(opts: GenerateTextOpts): Promise<string | null> {
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`},
    body: JSON.stringify({
      model: "gpt-4o-mini",
      max_tokens: opts.maxTokens ?? 1024,
      temperature: opts.temperature ?? 0.7,
      messages: [
        ...(opts.system ? [{ role: "system", content: opts.system }] : []),
        { role: "user", content: opts.prompt }]})});
  if (!r.ok) return null;
  const j = await r.json() as any;
  return j?.choices?.[0]?.message?.content ?? null;
}
