import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SettingsController } from './controllers/settings.controller';
import { BillingSetting } from './entities/billing-setting.entity';
import { ReminderSetting } from './entities/reminder-setting.entity';
import { TuitionTemplate } from './entities/tuition-template.entity';
import { SettingsService } from './services/settings.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BillingSetting,
      ReminderSetting,
      TuitionTemplate,
    ]),
  ],
  controllers: [SettingsController],
  providers: [SettingsService],
  exports: [SettingsService],
})
export class SettingsModule {}
