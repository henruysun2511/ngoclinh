import { Module } from '@nestjs/common';
import { PaymentsModule } from '../payments/payments.module';
import { ScheduleModule } from '../schedule/schedule.module';
import { StudentsModule } from '../students/students.module';
import { TuitionModule } from '../tuition/tuition.module';
import { DashboardController } from './controllers/dashboard.controller';
import { DashboardService } from './services/dashboard.service';

@Module({
  imports: [StudentsModule, ScheduleModule, TuitionModule, PaymentsModule],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
