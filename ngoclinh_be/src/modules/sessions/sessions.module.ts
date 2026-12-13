import { Module } from '@nestjs/common';
import { ScheduleModule } from '../schedule/schedule.module';
import { TuitionModule } from '../tuition/tuition.module';
import { SessionsController } from './controllers/sessions.controller';
import { SessionsService } from './services/sessions.service';

@Module({
  imports: [ScheduleModule, TuitionModule],
  controllers: [SessionsController],
  providers: [SessionsService],
  exports: [SessionsService],
})
export class SessionsModule {}
