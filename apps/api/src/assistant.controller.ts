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

interface AssistantUpstreamResponse {
  answer?: unknown;
  sources?: unknown;
}

@Controller('v1/assistant')
export class AssistantController {
  constructor(private readonly db: Store) {}

  @Get()
  availability() {
    return {
      enabled: Boolean(
        process.env.AI_ENDPOINT?.startsWith('https://') &&
        process.env.AI_SERVICE_KEY,
      ),
    };
  }

  @Post()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async ask(
    @Body() input: { message?: unknown; language?: unknown; consent?: unknown },
  ) {
    if (!this.availability().enabled) {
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

    await this.db.consentRecord.create({
      data: {
        subjectRef: 'ai-anon-' + randomUUID(),
        purpose: 'ai_query',
        dataCategories: 'single_question_and_language_only',
        recipient: 'Configured AI Service',
        consentVersion: 'ai-assistant-v1',
        channel: 'web',
      },
    });

    let rawData: unknown;
    try {
      const endpoint = process.env.AI_ENDPOINT ?? '';
      const serviceKey = process.env.AI_SERVICE_KEY ?? '';
      const response = await fetch(endpoint, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(15000),
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + serviceKey,
        },
        body: JSON.stringify({
          message: input.message.trim(),
          language: input.language,
        }),
      });
      if (!response.ok) {
        throw new Error('Upstream error');
      }
      rawData = (await response.json()) as unknown;
    } catch {
      throw new BadGatewayException('Assistant service unavailable');
    }

    if (!rawData || typeof rawData !== 'object') {
      throw new BadGatewayException('Malformed assistant response');
    }

    const data = rawData as AssistantUpstreamResponse;
    if (
      typeof data.answer !== 'string' ||
      !data.answer.trim() ||
      data.answer.length > 8000 ||
      !Array.isArray(data.sources) ||
      data.sources.length === 0 ||
      data.sources.length > 10
    ) {
      throw new BadGatewayException(
        'Ungrounded or malformed assistant response',
      );
    }

    const sources: string[] = data.sources.map((s: unknown) => {
      if (
        typeof s !== 'string' ||
        s.length > 1500 ||
        !URL.canParse(s) ||
        new URL(s).protocol !== 'https:'
      ) {
        throw new BadGatewayException('Invalid citation URL from assistant');
      }
      return s;
    });

    return {
      answer: data.answer.trim(),
      sources,
    };
  }
}
