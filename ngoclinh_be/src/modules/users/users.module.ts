import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UserRepository } from './repositories/user.repository';
import { UsersService } from './services/users.service';
import { ProfileController } from './controllers/profile.controller';
import { UsersController } from './controllers/users.controller';
import { UserMapper } from './mapper/user.mapper';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController, ProfileController],
  providers: [UserRepository, UsersService, UserMapper],
  exports: [UserRepository, UsersService, UserMapper],
})
export class UsersModule {}
