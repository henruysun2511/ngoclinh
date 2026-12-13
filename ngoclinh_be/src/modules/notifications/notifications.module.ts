import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsModule } from '../payments/payments.module';
import { ScheduleModule } from '../schedule/schedule.module';
import { SettingsModule } from '../settings/settings.module';
import { StudentsModule } from '../students/students.module';
import { TuitionModule } from '../tuition/tuition.module';
import { UsersModule } from '../users/users.module';
import { NotificationsController } from './controllers/notifications.controller';
import { Notification } from './entities/notification.entity';
import { NotificationsService } from './services/notifications.service';
import { NotificationWriterService } from './services/notification-writer.service';

@Module({
  imports: [
    SettingsModule,
    ScheduleModule,
    StudentsModule,
    TuitionModule,
    PaymentsModule,
    UsersModule,
    TypeOrmModule.forFeature([Notification]),
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService, NotificationWriterService],
  exports: [NotificationsService, NotificationWriterService],
})
export class NotificationsModule {}
