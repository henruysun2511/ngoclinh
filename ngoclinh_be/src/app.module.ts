import { Module, ClassSerializerInterceptor } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { InfrastructuresModule } from './infrastructures/infrastructures.module';
import { RolesGuard } from './common/guards/roles.guard';
import { HealthController } from './health.controller';
import { AuthModule } from './modules/auth/auth.module';
import { MediaModule } from './modules/media/media.module';
import { ProductsModule } from './modules/products/products.module';
import { SettingsModule } from './modules/settings/settings.module';
import { StudentsModule } from './modules/students/students.module';
import { ScheduleModule as TutorScheduleModule } from './modules/schedule/schedule.module';
import { SessionsModule } from './modules/sessions/sessions.module';
import { TuitionModule } from './modules/tuition/tuition.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { ChatModule } from './modules/chat/chat.module';
import { BroadcastsModule } from './modules/broadcasts/broadcasts.module';
import { AuditModule } from './modules/audit/audit.module';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { TasksModule } from './modules/tasks/tasks.module';
import { PinboardModule } from './modules/pinboard/pinboard.module';
import { FeedbackModule } from './modules/feedback/feedback.module';
import { TutorIntroModule } from './modules/tutor-intro/tutor-intro.module';
import { TutorContactsModule } from './modules/tutor-contacts/tutor-contacts.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    InfrastructuresModule,
    AuthModule,
    MediaModule,
    SettingsModule,
    StudentsModule,
    TutorScheduleModule,
    SessionsModule,
    TuitionModule,
    PaymentsModule,
    NotificationsModule,
    DashboardModule,
    ChatModule,
    TasksModule,
    PinboardModule,
    TutorIntroModule,
    TutorContactsModule,
    FeedbackModule,
    BroadcastsModule,
    AuditModule,
    ProductsModule, // Module CRUD mẫu, tách khỏi nghiệp vụ gia sư.
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ClassSerializerInterceptor,
    },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
