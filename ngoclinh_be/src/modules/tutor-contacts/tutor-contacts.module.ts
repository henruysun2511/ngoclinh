import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TutorIntroModule } from '../tutor-intro/tutor-intro.module';
import { UsersModule } from '../users/users.module';
import { PublicTutorContactsController } from './controllers/public-tutor-contacts.controller';
import { TutorContactsController } from './controllers/tutor-contacts.controller';
import { TutorContact } from './entities/tutor-contact.entity';
import { TutorContactRepository } from './repositories/tutor-contact.repository';
import { TutorContactsService } from './services/tutor-contacts.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([TutorContact]),
    TutorIntroModule,
    UsersModule,
  ],
  controllers: [TutorContactsController, PublicTutorContactsController],
  providers: [TutorContactRepository, TutorContactsService],
})
export class TutorContactsModule {}
