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
import { Store } from './store';

const DEFAULT_N8N_CHAT_URL =
  'https://n8n.srv1250834.hstgr.cloud/webhook/b76af309-b831-4e99-9bf2-c2ac178c1c18/chat';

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
      input.consent !== true ||
      typeof input.message !== 'string' ||
      !input.message.trim() ||
      input.message.length > 1000 ||
      (input.language !== 'bn' && input.language !== 'en')
    ) {
      throw new BadRequestException(
        'Valid question, language, and consent required',
      );
    }

    const sessionId =
      typeof input.sessionId === 'string' &&
      /^[a-zA-Z0-9_-]{8,80}$/.test(input.sessionId)
        ? input.sessionId
        : 'hivcare-' + randomUUID();

    await this.db.consentRecord.create({
      data: {
        subjectRef: 'ai-anon-' + randomUUID(),
        purpose: 'ai_query',
        dataCategories: 'single_question_and_language_only',
        recipient: cfg.isN8n
          ? 'Configured n8n AI Chat'
          : 'Configured AI Service',
        consentVersion: 'ai-assistant-v1',
        channel: 'web',
      },
    });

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

    return {
      answer,
      sources: extractSources(rawData),
      sessionId,
    };
  }
}
