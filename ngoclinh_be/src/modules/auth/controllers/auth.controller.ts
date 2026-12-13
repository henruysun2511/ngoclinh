import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { CookieOptions, Request, Response } from 'express';
import { Public } from '../../../common/decorators/public.decorator';
import {
  AuthUser,
  CurrentUser,
} from '../../../common/decorators/current-user.decorator';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import { AppConfig } from '../../../config/app.config';
import { AuthService } from '../services/auth.service';
import { ChangePasswordDto } from '../dto/request/change-password.dto';
import { ForgotPasswordDto } from '../dto/request/forgot-password.dto';
import { LoginDto } from '../dto/request/login.dto';
import { ResetPasswordDto } from '../dto/request/reset-password.dto';
import {
  AuthResponseDto,
  ForgotPasswordResponseDto,
} from '../dto/response/auth-response.dto';
import { AUTH_COOKIE_PATH, REFRESH_COOKIE } from '../constants/auth.constant';
import { AuthOriginGuard } from '../guards/auth-origin.guard';
import { AuthMapper } from '../mapper/auth.mapper';
import type { TokenPair } from '../services/auth.service';

@ApiTags('Auth')
@UseGuards(AuthOriginGuard)
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly mapper: AuthMapper,
  ) {}

  private cookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: ['production', 'staging'].includes(AppConfig.NODE_ENV),
      sameSite: 'lax',
      path: AUTH_COOKIE_PATH,
    };
  }

  private setRefreshCookie(pair: TokenPair, response: Response): void {
    response.cookie(REFRESH_COOKIE, pair.refresh_token, {
      ...this.cookieOptions(),
      expires: pair.session_expires_at,
    });
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @SwaggerDoc({
    summary: 'Đăng nhập bằng email và mật khẩu',
    bodyType: LoginDto,
    responseType: AuthResponseDto,
  })
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const pair = await this.auth.login(dto, req.ip || 'unknown');
    this.setRefreshCookie(pair, res);
    return ApiResponse.success(
      this.mapper.toResponse(pair),
      'Đăng nhập thành công',
    );
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth(REFRESH_COOKIE)
  @SwaggerDoc({
    summary: 'Gia hạn access token và xoay refresh token',
    description:
      'Hạn tuyệt đối của phiên không đổi. Frontend chỉ gửi một yêu cầu refresh tại một thời điểm.',
    responseType: AuthResponseDto,
  })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const pair = await this.auth.refresh(
      req.cookies?.[REFRESH_COOKIE],
      req.ip || 'unknown',
    );
    this.setRefreshCookie(pair, res);
    return ApiResponse.success(
      this.mapper.toResponse(pair),
      'Gia hạn phiên thành công',
    );
  }

  @Post('logout')
  @Roles(UserRole.ADMIN, UserRole.TUTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  @SwaggerDoc({
    summary: 'Đăng xuất phiên hiện tại',
    status: 204,
    bearerAuth: true,
  })
  async logout(
    @CurrentUser() user: AuthUser,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.auth.logout(user.id, user.session_id);
    res.clearCookie(REFRESH_COOKIE, this.cookieOptions());
  }

  @Post('password/change')
  @Roles(UserRole.ADMIN, UserRole.TUTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  @SwaggerDoc({
    summary: 'Đổi mật khẩu và thu hồi toàn bộ phiên',
    bodyType: ChangePasswordDto,
    status: 204,
    bearerAuth: true,
  })
  async changePassword(
    @CurrentUser() user: AuthUser,
    @Body() dto: ChangePasswordDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.auth.changePassword(user.id, user.session_id, dto);
    res.clearCookie(REFRESH_COOKIE, this.cookieOptions());
  }

  @Public()
  @Post('password/forgot')
  @HttpCode(HttpStatus.ACCEPTED)
  @SwaggerDoc({
    summary: 'Gửi email khôi phục mật khẩu',
    bodyType: ForgotPasswordDto,
    responseType: ForgotPasswordResponseDto,
    status: 202,
  })
  async forgotPassword(@Body() dto: ForgotPasswordDto, @Req() req: Request) {
    await this.auth.forgotPassword(dto.login_email, req.ip || 'unknown');
    const data: ForgotPasswordResponseDto = {
      message:
        'Nếu tài khoản hợp lệ, hướng dẫn khôi phục sẽ được gửi qua email',
    };
    return ApiResponse.success(
      data,
      'Đã tiếp nhận yêu cầu khôi phục',
      HttpStatus.ACCEPTED,
    );
  }

  @Public()
  @Post('password/reset')
  @HttpCode(HttpStatus.NO_CONTENT)
  @SwaggerDoc({
    summary: 'Đặt lại mật khẩu bằng token email',
    bodyType: ResetPasswordDto,
    status: 204,
  })
  async resetPassword(
    @Body() dto: ResetPasswordDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.auth.resetPassword(dto, req.ip || 'unknown');
    res.clearCookie(REFRESH_COOKIE, this.cookieOptions());
  }
}
