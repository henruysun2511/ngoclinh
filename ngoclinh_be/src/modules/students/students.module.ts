import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsController } from './controllers/students.controller';
import { Student } from './entities/student.entity';
import { StudentFeeRate } from './entities/student-fee-rate.entity';
import { StudentStatusHistory } from './entities/student-status-history.entity';
import { StudentRepository } from './repositories/student.repository';
import { StudentsService } from './services/students.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Student,
      StudentStatusHistory,
      StudentFeeRate,
    ]),
  ],
  controllers: [StudentsController],
  providers: [StudentRepository, StudentsService],
  exports: [StudentRepository, StudentsService],
})
export class StudentsModule {}
