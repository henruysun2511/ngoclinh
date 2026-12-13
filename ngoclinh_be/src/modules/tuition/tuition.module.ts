import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsModule } from '../payments/payments.module';
import { ScheduleModule } from '../schedule/schedule.module';
import { SettingsModule } from '../settings/settings.module';
import { StudentsModule } from '../students/students.module';
import { UsersModule } from '../users/users.module';
import { TuitionController } from './controllers/tuition.controller';
import { BillingPeriod } from './entities/billing-period.entity';
import { TuitionAdjustment } from './entities/tuition-adjustment.entity';
import { TuitionStatementItem } from './entities/tuition-statement-item.entity';
import { TuitionStatementVersion } from './entities/tuition-statement-version.entity';
import { TuitionStatement } from './entities/tuition-statement.entity';
import { TuitionService } from './services/tuition.service';

@Module({
  imports: [
    SettingsModule,
    StudentsModule,
    ScheduleModule,
    UsersModule,
    forwardRef(() => PaymentsModule),
    TypeOrmModule.forFeature([
      BillingPeriod,
      TuitionStatement,
      TuitionAdjustment,
      TuitionStatementVersion,
      TuitionStatementItem,
    ]),
  ],
  controllers: [TuitionController],
  providers: [TuitionService],
  exports: [TuitionService],
})
export class TuitionModule {}
