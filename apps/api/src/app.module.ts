import { AssistantController } from './assistant.controller';
import { Retention } from './retention';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PortalController } from './portal.controller';
import { Store } from './store';

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }])],
  controllers: [AppController, PortalController, AssistantController],
  providers: [
    AppService,
    Store,
    Retention,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
