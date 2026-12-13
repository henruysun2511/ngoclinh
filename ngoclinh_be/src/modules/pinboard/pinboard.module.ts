import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StorageModule } from '../../infrastructures/storage/storage.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { PaymentsModule } from '../payments/payments.module';
import { PinboardController } from './controllers/pinboard.controller';
import { Pinboard } from './entities/pinboard.entity';
import { PinboardImage } from './entities/pinboard-image.entity';
import { PinboardService } from './services/pinboard.service';
@Module({
  imports: [
    TypeOrmModule.forFeature([Pinboard, PinboardImage]),
    StorageModule,
    NotificationsModule,
    PaymentsModule,
  ],
  controllers: [PinboardController],
  providers: [PinboardService],
})
export class PinboardModule {}
