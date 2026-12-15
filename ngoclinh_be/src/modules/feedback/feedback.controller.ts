import {
  Body,
  Controller,
  ExecutionContext,
  Get,
  Injectable,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { Request } from "express";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  AuthUser,
  CurrentUser,
} from "../../common/decorators/current-user.decorator";
import { Public } from "../../common/decorators/public.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { UserRole } from "../../common/enums/user-role.enum";
import { ApiResponse } from "../../common/response/api-response";
import {
  CreateFeedbackDto,
  FeedbackQueryDto,
  UpdateFeedbackDto,
} from "./dto/feedback.dto";
import { FeedbackService } from "./feedback.service";

@Injectable()
export class OptionalFeedbackAuthGuard extends AuthGuard("jwt") {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    // If a caller presents credentials, validate them rather than silently
    // attributing an expired or forged token to a guest.
    return request.headers.authorization ? super.canActivate(context) : true;
  }
}

@ApiTags("Feedback")
@Controller("feedback")
export class FeedbackController {
  constructor(private readonly service: FeedbackService) {}

  @Post()
  @Public()
  @UseGuards(OptionalFeedbackAuthGuard)
  async submit(
    @Body() dto: CreateFeedbackDto,
    @CurrentUser() user: AuthUser | undefined,
    @Req() req: Request,
  ) {
    return ApiResponse.success(
      await this.service.submit(
        dto,
        user,
        req.ip || req.socket.remoteAddress || "unknown",
      ),
      "Admin Mèo đã nhận góp ý của bạn.",
      201,
    );
  }
}

@ApiTags("Admin Feedback")
@ApiBearerAuth()
@Controller("admin/feedback")
@Roles(UserRole.ADMIN)
export class AdminFeedbackController {
  constructor(private readonly service: FeedbackService) {}

  @Get()
  async list(@Query() query: FeedbackQueryDto) {
    return ApiResponse.success(
      await this.service.list(query),
      "Đã lấy danh sách góp ý.",
    );
  }

  @Get(":id")
  async detail(@Param("id", new ParseUUIDPipe()) id: string) {
    return ApiResponse.success(
      await this.service.detail(id),
      "Đã lấy nội dung góp ý.",
    );
  }

  @Patch(":id")
  async update(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateFeedbackDto,
    @CurrentUser("id") adminId: string,
  ) {
    return ApiResponse.success(
      await this.service.update(id, dto, adminId),
      "Đã cập nhật góp ý.",
    );
  }
}
