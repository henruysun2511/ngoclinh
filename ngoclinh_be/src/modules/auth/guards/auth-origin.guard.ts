import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { isAllowedOrigin } from '../../../common/utils/origin.util';
import { InvalidOriginException } from '../exceptions/auth.exception';

@Injectable()
export class AuthOriginGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return true;
    const origin = request.get('origin');
    // Non-browser clients need no Origin; reject browser cross-site requests without one.
    if (!origin && request.get('sec-fetch-site') !== 'cross-site') return true;
    if (origin && isAllowedOrigin(origin)) return true;
    throw new InvalidOriginException();
  }
}
