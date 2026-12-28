import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StorageModule } from '../../infrastructures/storage/storage.module';
import { User } from '../users/entities/user.entity';
import { PublicTutorIntroController } from './controllers/public-tutor-intro.controller';
import { TutorIntroController } from './controllers/tutor-intro.controller';
import { TutorIntroPage } from './entities/tutor-intro-page.entity';
import { TutorIntroService } from './services/tutor-intro.service';

@Module({
  imports: [TypeOrmModule.forFeature([TutorIntroPage, User]), StorageModule],
  controllers: [TutorIntroController, PublicTutorIntroController],
  providers: [TutorIntroService],
  exports: [TutorIntroService],
})
export class TutorIntroModule {}
