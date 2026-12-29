import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StorageModule } from '../../infrastructures/storage/storage.module';
import { UsersModule } from '../users/users.module';
import { PublicTutorIntroController } from './controllers/public-tutor-intro.controller';
import { TutorIntroController } from './controllers/tutor-intro.controller';
import { TutorIntroPage } from './entities/tutor-intro-page.entity';
import { TutorIntroRepository } from './repositories/tutor-intro.repository';
import { TutorIntroService } from './services/tutor-intro.service';

@Module({
  imports: [TypeOrmModule.forFeature([TutorIntroPage]), StorageModule, UsersModule],
  controllers: [TutorIntroController, PublicTutorIntroController],
  providers: [TutorIntroRepository, TutorIntroService],
  exports: [TutorIntroService],
})
export class TutorIntroModule {}
