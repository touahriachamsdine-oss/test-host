import 'server-only';

const DEFAULT_BASE_URL = 'http://127.0.0.1:11434';
const DEFAULT_MODEL = 'qwen2.5:7b-instruct';

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

export function getOllamaConfig() {
  const baseUrl = (process.env.OLLAMA_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, '');
  const model = process.env.OLLAMA_MODEL || DEFAULT_MODEL;
  return { baseUrl, model };
}

export async function chatCompletion(
  messages: ChatMessage[],
  options?: { temperature?: number; maxTokens?: number }
) {
  const { baseUrl, model } = getOllamaConfig();
  const res = await fetch(`${baseUrl}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages,
      temperature: options?.temperature ?? 0.2,
      max_tokens: options?.maxTokens ?? 800,
      stream: false
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(120_000)
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`ollama_error_${res.status}:${text.slice(0, 200)}`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    model?: string;
  };
  const content = data.choices?.[0]?.message?.content ?? '';
  return { content, model: data.model || model };
}
