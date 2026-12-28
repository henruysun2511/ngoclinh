import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TutorIntroPage } from '../tutor-intro/entities/tutor-intro-page.entity';
import { User } from '../users/entities/user.entity';
import { PublicTutorContactsController } from './controllers/public-tutor-contacts.controller';
import { TutorContactsController } from './controllers/tutor-contacts.controller';
import { TutorContact } from './entities/tutor-contact.entity';
import { TutorContactsService } from './services/tutor-contacts.service';

@Module({
  imports: [TypeOrmModule.forFeature([TutorContact, TutorIntroPage, User])],
  controllers: [TutorContactsController, PublicTutorContactsController],
  providers: [TutorContactsService],
})
export class TutorContactsModule {}
