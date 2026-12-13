import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsModule } from '../students/students.module';
import { TuitionModule } from '../tuition/tuition.module';
import { PaymentsController } from './controllers/payments.controller';
import { PaymentAllocation } from './entities/payment-allocation.entity';
import { PaymentHistory } from './entities/payment-history.entity';
import { Payment } from './entities/payment.entity';
import { PaymentsService } from './services/payments.service';

@Module({
  imports: [
    StudentsModule,
    forwardRef(() => TuitionModule),
    TypeOrmModule.forFeature([Payment, PaymentAllocation, PaymentHistory]),
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
