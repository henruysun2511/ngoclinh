import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsController } from './controllers/students.controller';
import { Student } from './entities/student.entity';
import { StudentDailyNote } from './entities/student-daily-note.entity';
import { StudentFeeRate } from './entities/student-fee-rate.entity';
import { StudentStatusHistory } from './entities/student-status-history.entity';
import { StudentRepository } from './repositories/student.repository';
import { StudentsMonthlySheetService } from './services/students-monthly-sheet.service';
import { StudentsService } from './services/students.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Student,
      StudentDailyNote,
      StudentStatusHistory,
      StudentFeeRate,
    ]),
  ],
  controllers: [StudentsController],
  providers: [StudentRepository, StudentsService, StudentsMonthlySheetService],
  exports: [StudentRepository, StudentsService],
})
export class StudentsModule {}
