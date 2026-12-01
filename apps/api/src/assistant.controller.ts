import {
  BadGatewayException,
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { randomUUID } from 'node:crypto';
import { readPrivate, seal } from './private-text';
import { Store } from './store';

const DEFAULT_N8N_CHAT_URL =
  'https://n8n.srv1250834.hstgr.cloud/webhook/b76af309-b831-4e99-9bf2-c2ac178c1c18/chat';

const BN_DIGIT_MAP: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

function normalizeDigits(text: string): string {
  return text.replace(/[০-৯]/g, (ch) => BN_DIGIT_MAP[ch] ?? ch);
}

const NON_NAME_WORDS = new Set([
  'hiv',
  'aids',
  'positive',
  'negative',
  'scared',
  'worried',
  'asking',
  'looking',
  'trying',
  'living',
  'taking',
  'feeling',
  'having',
  'here',
  'interested',
  'sure',
  'not',
  'from',
  'very',
  'fine',
  'okay',
  'ok',
  'good',
  'bad',
  'sick',
  'afraid',
  'pregnant',
  'tested',
]);

function detectPersonalInfo(rawText: string): {
  hasPersonalInfo: boolean;
  name: string;
  phone: string;
  email: string;
} {
  const normalized = normalizeDigits(rawText);

  // 1. Email address
  const emailMatch = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.exec(
    normalized,
  );
  const email = emailMatch ? emailMatch[0].toLowerCase().slice(0, 120) : '';

  // 2. Phone number (BD mobile 01[3-9]xxxxxxxx or international 9-15 digits, ignoring helplines/years)
  let phone = '';
  const bdPhoneMatch = /(?:\+?88[\s-]?)?01[3-9][\s-]?\d{2}[\s-]?\d{6}/.exec(
    normalized,
  );
  if (bdPhoneMatch) {
    phone = bdPhoneMatch[0].replace(/\s+/g, '').slice(0, 32);
  } else {
    const genMatches = normalized.match(/\+?\d[\d\s()-]{8,16}\d/g) ?? [];
    for (const candidate of genMatches) {
      const digitsOnly = candidate.replace(/\D/g, '');
      if (
        digitsOnly.length >= 9 &&
        digitsOnly.length <= 15 &&
        digitsOnly !== '959595'
      ) {
        phone = candidate.trim().slice(0, 32);
        break;
      }
    }
  }

  // 3. Explicit self-introduced name (EN or BN)
  let name = '';
  const enNameMatch =
    /(?:my name is|name\s*[:=-]|this is|call me)\s+([a-zA-Z][a-zA-Z .'-]{1,40})/i.exec(
      rawText,
    );
  if (enNameMatch) {
    const candidate = enNameMatch[1]
      .split(/[,.\n!?]/)[0]
      .replace(/\b(?:and|from|my|phone|number|email|at|is)\b.*$/i, '')
      .trim();
    const firstWord = candidate.split(/\s+/)[0]?.toLowerCase() ?? '';
    if (candidate.length >= 2 && !NON_NAME_WORDS.has(firstWord)) {
      name = candidate.slice(0, 60);
    }
  }
  if (!name) {
    const bnNameMatch = /(?:আমার নাম|নাম\s*[:=-])\s*([^\n,।!?]{2,40})/.exec(
      rawText,
    );
    if (bnNameMatch) {
      name = bnNameMatch[1].trim().slice(0, 60);
    }
  }

  // 4. Personal contact/location cues
  const hasContactCue =
    /(?:\b(?:call me|contact me|my phone|my number|my mobile|my email|whatsapp|imo|facebook|my address|reach me)\b|আমার ফোন|আমার মোবাইল|আমার নম্বর|আমার নাম্বার|যোগাযোগ করুন|কল করুন|আমার ঠিকানা|হোয়াটসঅ্যাপ)/i.test(
      rawText,
    );

  const hasPersonalInfo = Boolean(phone || email || name || hasContactCue);
  return { hasPersonalInfo, name, phone, email };
}

function extractAnswerText(payload: unknown): string {
  if (typeof payload === 'string') {
    return payload.trim();
  }
  if (Array.isArray(payload) && payload.length > 0) {
    return extractAnswerText(payload[0]);
  }
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    for (const key of [
      'output',
      'answer',
      'text',
      'response',
      'reply',
      'message',
      'content',
    ]) {
      if (typeof obj[key] === 'string' && obj[key].trim()) {
        return obj[key].trim();
      }
    }
    if (obj.data && typeof obj.data === 'object') {
      return extractAnswerText(obj.data);
    }
  }
  return '';
}

function extractSources(payload: unknown): string[] {
  const obj =
    Array.isArray(payload) &&
    payload.length > 0 &&
    typeof payload[0] === 'object'
      ? (payload[0] as Record<string, unknown>)
      : payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
  if (!obj || !Array.isArray(obj.sources)) return [];
  const valid: string[] = [];
  for (const s of obj.sources.slice(0, 10)) {
    if (
      typeof s === 'string' &&
      s.length <= 1500 &&
      URL.canParse(s) &&
      new URL(s).protocol === 'https:'
    ) {
      valid.push(s);
    }
  }
  return valid;
}

@Controller('v1/assistant')
export class AssistantController {
  constructor(private readonly db: Store) {}

  private getConfig(): { url: string; apiKey: string; isN8n: boolean } {
    const customEndpoint = process.env.AI_ENDPOINT?.trim() || '';
    const customKey = process.env.AI_SERVICE_KEY?.trim() || '';
    if (customEndpoint.startsWith('https://') && customKey) {
      return {
        url: customEndpoint,
        apiKey: customKey,
        isN8n: customEndpoint.includes('/webhook'),
      };
    }
    const n8nUrl = (
      process.env.N8N_CHAT_WEBHOOK_URL ?? DEFAULT_N8N_CHAT_URL
    ).trim();
    if (n8nUrl.startsWith('https://')) {
      return {
        url: n8nUrl,
        apiKey: process.env.N8N_CHAT_AUTH_TOKEN?.trim() || '',
        isN8n: true,
      };
    }
    return { url: '', apiKey: '', isN8n: false };
  }

  @Get()
  availability() {
    const cfg = this.getConfig();
    return {
      enabled: Boolean(cfg.url),
      provider: cfg.isN8n ? 'n8n' : 'custom',
    };
  }

  @Post()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  async ask(
    @Body()
    input: {
      message?: unknown;
      language?: unknown;
      consent?: unknown;
      sessionId?: unknown;
    },
  ) {
    const cfg = this.getConfig();
    if (!cfg.url) {
      throw new ServiceUnavailableException(
        'AI assistant is not enabled for this environment',
      );
    }
    if (
      typeof input.message !== 'string' ||
      !input.message.trim() ||
      input.message.length > 1000 ||
      (input.language !== 'bn' && input.language !== 'en')
    ) {
      throw new BadRequestException('Valid question and language required');
    }

    const sessionId =
      typeof input.sessionId === 'string' &&
      /^[a-zA-Z0-9_-]{8,80}$/.test(input.sessionId)
        ? input.sessionId
        : 'hivcare-' + randomUUID();

    const trimmedQuestion = input.message.trim();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/plain',
    };
    if (cfg.apiKey) {
      headers.Authorization = 'Bearer ' + cfg.apiKey;
    }

    const bodyPayload = cfg.isN8n
      ? {
          action: 'sendMessage',
          sessionId,
          chatInput: trimmedQuestion,
          language: input.language,
        }
      : {
          message: trimmedQuestion,
          language: input.language,
        };

    let rawData: unknown;
    try {
      const response = await fetch(cfg.url, {
        method: 'POST',
        signal: AbortSignal.timeout(45000),
        headers,
        body: JSON.stringify(bodyPayload),
      });
      if (!response.ok) {
        throw new Error(`Upstream HTTP ${response.status}`);
      }
      const contentType = response.headers.get('content-type') || '';
      const rawText = await response.text();
      if (
        contentType.includes('application/json') ||
        rawText.trim().startsWith('{') ||
        rawText.trim().startsWith('[')
      ) {
        try {
          rawData = JSON.parse(rawText) as unknown;
        } catch {
          rawData = rawText;
        }
      } else {
        rawData = rawText;
      }
    } catch {
      throw new BadGatewayException('Assistant service unavailable');
    }

    const answer = extractAnswerText(rawData);
    if (!answer || answer.length > 12000) {
      throw new BadGatewayException('Empty or malformed assistant response');
    }

    // If user shared personal/contact details (or already started a lead in this session),
    // save encrypted in PostgreSQL / Supabase ChatLead table for Admin Control Panel review.
    try {
      const detected = detectPersonalInfo(trimmedQuestion);
      const existingLead = await this.db.chatLead.findUnique({
        where: { sessionId },
      });
      if (detected.hasPersonalInfo || existingLead) {
        if (existingLead) {
          const prevMsg = readPrivate(existingLead.userMessage) ?? '';
          const prevReply = readPrivate(existingLead.botReply) ?? '';
          const combinedMsg = (
            prevMsg ? `${prevMsg}\n---\n${trimmedQuestion}` : trimmedQuestion
          ).slice(0, 6000);
          const combinedReply = (
            prevReply ? `${prevReply}\n---\n${answer}` : answer
          ).slice(0, 6000);
          await this.db.chatLead.update({
            where: { sessionId },
            data: {
              language: input.language,
              userMessage: seal(combinedMsg),
              botReply: seal(combinedReply),
              ...(detected.name ? { extractedName: seal(detected.name) } : {}),
              ...(detected.phone
                ? { extractedPhone: seal(detected.phone) }
                : {}),
              ...(detected.email
                ? { extractedEmail: seal(detected.email) }
                : {}),
            },
          });
        } else {
          await this.db.chatLead.create({
            data: {
              sessionId,
              language: input.language,
              userMessage: seal(trimmedQuestion.slice(0, 6000)),
              botReply: seal(answer.slice(0, 6000)),
              extractedName: detected.name ? seal(detected.name) : '',
              extractedPhone: detected.phone ? seal(detected.phone) : '',
              extractedEmail: detected.email ? seal(detected.email) : '',
              status: 'NEW',
            },
          });
        }
      }
    } catch {
      // Never interrupt user chat response if lead persistence encounters a transient error
    }

    return {
      answer,
      sources: extractSources(rawData),
      sessionId,
    };
  }
}
