import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { AppConfig } from './src/config/app.config';

dotenv.config();

export default new DataSource({
  type: 'postgres',
  host: AppConfig.DB_HOST,
  port: AppConfig.DB_PORT,
  database: AppConfig.DB_NAME,
  username: AppConfig.DB_USER,
  password: AppConfig.DB_PASS,
  ssl: AppConfig.DB_SSL_OPTIONS,
  poolSize: AppConfig.DB_POOL_MAX,
  entities: [__dirname + '/src/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/src/database/migrations/*{.ts,.js}'],
  synchronize: false,
  invalidWhereValuesBehavior: { null: 'throw', undefined: 'throw' },
  logging: AppConfig.IS_DEV,
});
