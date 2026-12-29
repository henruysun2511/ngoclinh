import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatModule } from '../chat/chat.module';
import { UsersModule } from '../users/users.module';
import { BroadcastsController } from './controllers/broadcasts.controller';
import { AdminBroadcastRecipient } from './entities/admin-broadcast-recipient.entity';
import { AdminBroadcast } from './entities/admin-broadcast.entity';
import { BroadcastRepository } from './repositories/broadcast.repository';
import { BroadcastsService } from './services/broadcasts.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([AdminBroadcast, AdminBroadcastRecipient]),
    ChatModule,
    UsersModule,
  ],
  controllers: [BroadcastsController],
  providers: [BroadcastRepository, BroadcastsService],
  exports: [BroadcastsService],
})
export class BroadcastsModule {}
