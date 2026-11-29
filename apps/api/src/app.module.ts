import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';
import { CatalogueModule } from './catalogue/catalogue.module';
import { validateEnv } from './config/env';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health/health.controller';
import { LiveModule } from './live/live.module';
import { OutboxModule } from './outbox/outbox.module';
import { OutboxWorkerModule } from './outbox/outbox-worker.module';
import { PaymentsCoreModule } from './payments/payments-core.module';
import { PaymentsModule } from './payments/payments.module';
import { HoldExpiryService } from './reservations/hold-expiry.service';
import { ReservationsModule } from './reservations/reservations.module';
import { ShowtimesModule } from './showtimes/showtimes.module';
import { TicketsModule } from './tickets/tickets.module';
import { WorkerJobs } from './worker/jobs';

// Set RUN_JOBS_IN_API=true to run the background jobs inside the API process.
const withJobs = process.env.RUN_JOBS_IN_API === 'true';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    // Real limits are set per route (see common/rate-limit/limits.ts).
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 100 }]),
    DatabaseModule,
    AuthModule,
    OutboxModule,
    CatalogueModule,
    ShowtimesModule,
    ReservationsModule,
    PaymentsModule,
    BookingsModule,
    TicketsModule,
    LiveModule,
    ...(withJobs ? [OutboxWorkerModule, PaymentsCoreModule] : []),
  ],
  controllers: [HealthController],
  providers: withJobs ? [HoldExpiryService, WorkerJobs] : [],
})
export class AppModule {}
