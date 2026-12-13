import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatModule } from '../chat/chat.module';
import { User } from '../users/entities/user.entity';
import { BroadcastsController } from './controllers/broadcasts.controller';
import { AdminBroadcastRecipient } from './entities/admin-broadcast-recipient.entity';
import { AdminBroadcast } from './entities/admin-broadcast.entity';
import { BroadcastsService } from './services/broadcasts.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([AdminBroadcast, AdminBroadcastRecipient, User]),
    ChatModule,
  ],
  controllers: [BroadcastsController],
  providers: [BroadcastsService],
  exports: [BroadcastsService],
})
export class BroadcastsModule {}
