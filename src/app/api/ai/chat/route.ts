import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { assertSameOrigin } from '@/lib/csrf';
import { rateLimit } from '@/lib/rate-limit';
import { chatCompletion, getOllamaConfig } from '@/lib/ollama';
import { ForbiddenError } from '@/lib/db';
import { auth } from '@/auth';
import { getVerifiedById } from '@/lib/public-startups';
import { isLocale } from '@/lib/search-plan';
import type { Locale } from '@/i18n/routing';

function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') ?? 'unknown';
}

const messageSchema = z.object({
  role: z.enum(['system', 'user', 'assistant']),
  content: z.string().min(1).max(8000)
});

const schema = z.object({
  startupId: z.string().min(1).max(120).optional(),
  locale: z.string().min(2).max(8).optional(),
  messages: z.array(messageSchema).min(1).max(40),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().int().min(1).max(2048).optional()
});

function asText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map((v) => asText(v)).filter(Boolean).join('; ');
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return '';
    }
  }
  return String(value);
}

function buildProjectContext(startup: Record<string, unknown>, locale: string): string {
  const lines: string[] = [];
  const push = (label: string, value: unknown) => {
    const text = asText(value).trim();
    if (text) lines.push(`${label}: ${text}`);
  };

  push('Name', startup.name);
  push('ID', startup.id);
  push('Domain', startup.domain);
  push('Sub-domain', startup.subDomain);
  push('Country', startup.country);
  push('HQ city', startup.hqCity);
  push('Year founded', startup.yearFounded);
  push('Status', startup.status);
  push('Priority', startup.priority);
  push('Summary', startup.shortDescription);
  push('Why relevant', startup.whyRelevant);
  push('Algeria value', startup.algeriaValue);
  push('Technology', startup.technology);
  push('Concept', startup.concept);
  push('Build approach', startup.buildApproach);
  push('Product issues / risks to solve', startup.productIssues);
  push('History', startup.history);
  push('Team recommendation', Array.isArray(startup.teamRec) ? (startup.teamRec as Array<{role:string;count:number}>).map((r) => `${r.count}x ${r.role}`).join(', ') : startup.teamRec);
  push('Main sellers / competitors', startup.mainSellers);
  push('Difficulty score', startup.difficultyScore);
  push('Difficulty breakdown', startup.difficultyBreakdown);
  push('Official site', startup.officialSite);
  push('Source URL', startup.sourceUrl);
  push('Source note', startup.sourceNote);

  return [
    `You are Al Mulhim's local project assistant. Answer questions about this specific project using ONLY the project record below.`,
    `If the answer is not in the record, say clearly what is missing and suggest what to verify. Do not invent facts, numbers, partners, or funding.`,
    `Be practical and concrete. When useful, give steps for building an MVP in Algeria with a small student team.`,
    `Reply in the user's language (preferred: ${locale}).`,
    '',
    'PROJECT RECORD:',
    ...lines.map((l) => `- ${l}`)
  ].join('\n');
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: 'cross_origin' }, { status: 403 });
    }
    throw error;
  }

  const authHeader = request.headers.get('authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const apiKey = process.env.AI_API_KEY;
  const authorizedByKey = Boolean(apiKey) && bearer.length > 0 && bearer === apiKey;

  const requireAuth = process.env.AI_CHAT_REQUIRE_AUTH === 'true';

  if (!authorizedByKey && requireAuth) {
    const session = await auth();
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (!session?.user || (role !== 'admin' && role !== 'reviewer' && role !== 'team' && role !== 'member')) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }
  }

  const ip = clientIp(request);
  const limited = rateLimit(`ai-chat:${ip}`, 20, 60_000);
  if (!limited.allowed) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSec: limited.retryAfterSec },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
  }

  const locale = isLocale(parsed.data.locale ?? '') ? (parsed.data.locale as Locale) : 'en';
  let messages = parsed.data.messages;

  if (parsed.data.startupId) {
    const startup = await getVerifiedById(parsed.data.startupId, locale);
    if (!startup) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }
    const system = buildProjectContext(startup as unknown as Record<string, unknown>, locale);
    // keep only user/assistant messages from client; server controls system prompt
    const convo = messages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-20);
    messages = [{ role: 'system', content: system }, ...convo];
  } else if (!authorizedByKey) {
    // generic chat without project context is limited to authenticated staff/key
    const session = await auth();
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (!session?.user || (role !== 'admin' && role !== 'reviewer' && role !== 'team')) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }
  }

  try {
    const result = await chatCompletion(messages, {
      temperature: parsed.data.temperature ?? 0.2,
      maxTokens: parsed.data.maxTokens ?? 700
    });
    return NextResponse.json({
      object: 'chat.completion',
      model: result.model,
      choices: [
        {
          index: 0,
          message: { role: 'assistant', content: result.content },
          finish_reason: 'stop'
        }
      ]
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'ai_error';
    console.error('[ai/chat] completion failed:', message);
    if (message.startsWith('ollama_error_')) {
      return NextResponse.json({ error: 'ai_upstream_error' }, { status: 502 });
    }
    // surface the cause outside production to make local troubleshooting possible
    if (process.env.NODE_ENV !== 'production') {
      return NextResponse.json({ error: 'ai_unavailable', detail: message }, { status: 503 });
    }
    return NextResponse.json({ error: 'ai_unavailable' }, { status: 503 });
  }
}

export async function GET() {
  const { baseUrl, model } = getOllamaConfig();
  return NextResponse.json({
    ok: true,
    provider: 'ollama',
    baseUrlConfigured: Boolean(baseUrl),
    model
  });
}
