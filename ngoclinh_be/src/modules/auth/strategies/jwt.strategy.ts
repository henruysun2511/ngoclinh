import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AppConfig } from '../../../config/app.config';
import { AuthUser } from '../../../common/decorators/current-user.decorator';
import { JWT_AUDIENCE, JWT_ISSUER } from '../constants/auth.constant';
import { AuthService } from '../services/auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly auth: AuthService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: AppConfig.JWT_SECRET,
      ignoreExpiration: false,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithms: ['HS256'],
    });
  }

  validate(payload: { sub?: unknown; sid?: unknown }): Promise<AuthUser> {
    return this.auth.validateSession(payload.sub, payload.sid);
  }
}
