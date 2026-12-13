import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsModule } from '../students/students.module';
import { ScheduleController } from './controllers/schedule.controller';
import { Lesson } from './entities/lesson.entity';
import { LessonHistory } from './entities/lesson-history.entity';
import { RecurringSchedule } from './entities/recurring-schedule.entity';
import { ScheduleGenerationAttempt } from './entities/schedule-generation-attempt.entity';
import { ScheduleService } from './services/schedule.service';

@Module({
  imports: [
    StudentsModule,
    TypeOrmModule.forFeature([
      RecurringSchedule,
      Lesson,
      LessonHistory,
      ScheduleGenerationAttempt,
    ]),
  ],
  controllers: [ScheduleController],
  providers: [ScheduleService],
  exports: [ScheduleService],
})
export class ScheduleModule {}
