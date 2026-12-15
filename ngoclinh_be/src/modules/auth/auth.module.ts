import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfig } from '../../config/app.config';
import { UsersModule } from '../users/users.module';
import { AuthSession } from './entities/auth-session.entity';
import { PasswordResetToken } from './entities/password-reset-token.entity';
import { AuthRateLimit } from './entities/auth-rate-limit.entity';
import { AuthController } from './controllers/auth.controller';
import { AuthService } from './services/auth.service';
import { AuthRateLimitService } from './services/auth-rate-limit.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AuthOriginGuard } from './guards/auth-origin.guard';
import { AuthSessionRepository } from './repositories/auth-session.repository';
import { PasswordResetTokenRepository } from './repositories/password-reset-token.repository';
import { AuthRateLimitRepository } from './repositories/auth-rate-limit.repository';
import { AuthMapper } from './mapper/auth.mapper';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    TypeOrmModule.forFeature([AuthSession, PasswordResetToken, AuthRateLimit]),
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: AppConfig.JWT_SECRET,
        signOptions: { algorithm: 'HS256' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthRateLimitService,
    AuthSessionRepository,
    PasswordResetTokenRepository,
    AuthRateLimitRepository,
    AuthMapper,
    JwtStrategy,
    JwtAuthGuard,
    AuthOriginGuard,
  ],
  exports: [JwtAuthGuard, AuthRateLimitService],
})
export class AuthModule {}
