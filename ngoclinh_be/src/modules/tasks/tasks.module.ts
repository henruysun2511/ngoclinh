import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsModule } from '../notifications/notifications.module';
import { TasksController } from './controllers/tasks.controller';
import { TaskChecklistItem } from './entities/task-checklist-item.entity';
import { TaskHistory } from './entities/task-history.entity';
import { TaskReminder } from './entities/task-reminder.entity';
import { Task } from './entities/task.entity';
import { TaskRemindersService } from './services/task-reminders.service';
import { TasksService } from './services/tasks.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Task,
      TaskChecklistItem,
      TaskReminder,
      TaskHistory,
    ]),
    NotificationsModule,
  ],
  controllers: [TasksController],
  providers: [TasksService, TaskRemindersService],
  exports: [TasksService],
})
export class TasksModule {}
