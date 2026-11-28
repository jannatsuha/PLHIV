import {
  Injectable,
  OnApplicationBootstrap,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { Store } from './store';

@Injectable()
export class Retention implements OnApplicationBootstrap, OnModuleDestroy {
  private interval?: NodeJS.Timeout;
  constructor(private readonly db: Store) {}

  async sweep() {
    const now = new Date();
    await this.db.$transaction([
      this.db.ticket.deleteMany({
        where: { expiresAt: { lte: now } },
      }),
      this.db.application.deleteMany({
        where: { expiresAt: { lte: now } },
      }),
    ]);
  }

  async onApplicationBootstrap() {
    await this.sweep().catch(() =>
      Logger.warn(
        'Initial retention sweep deferred (DB unreachable)',
        'Retention',
      ),
    );
    this.interval = setInterval(() => {
      this.sweep().catch(() =>
        Logger.error('Retention sweep failed', 'Retention'),
      );
    }, 60000);
    this.interval.unref();
  }

  onModuleDestroy() {
    clearInterval(this.interval);
  }
}
