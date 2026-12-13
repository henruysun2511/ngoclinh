import { Injectable } from '@nestjs/common';
import { AuthResponseDto } from '../dto/response/auth-response.dto';
import type { TokenPair } from '../services/auth.service';

@Injectable()
export class AuthMapper {
  toResponse(pair: TokenPair): AuthResponseDto {
    return {
      access_token: pair.access_token,
      expires_in: pair.expires_in,
      token_type: pair.token_type,
      user: pair.user,
      session_expires_at: pair.session_expires_at,
    };
  }
}
