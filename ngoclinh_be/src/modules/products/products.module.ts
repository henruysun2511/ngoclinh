import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { ProductRepository } from './repositories/product.repository';
import { ProductsService } from './services/products.service';
import { ProductsController } from './controllers/products.controller';
import { ProductMapper } from './mapper/product.mapper';
import { UsersModule } from '../users/users.module';
import { AdminProductsController } from './controllers/admin-products.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Product]), UsersModule],
  controllers: [ProductsController, AdminProductsController],
  providers: [ProductRepository, ProductsService, ProductMapper],
  exports: [ProductsService],
})
export class ProductsModule {}
