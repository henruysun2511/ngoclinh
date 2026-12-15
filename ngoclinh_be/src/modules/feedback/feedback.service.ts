import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { tokenHash } from "../../common/utils/token.util";
import { AuthUser } from "../../common/decorators/current-user.decorator";
import { PaginatedResponse } from "../../common/response/paginated-response";
import { AuthRateLimitService } from "../auth/services/auth-rate-limit.service";
import { User } from "../users/entities/user.entity";
import {
  CreateFeedbackDto,
  FeedbackQueryDto,
  UpdateFeedbackDto,
} from "./dto/feedback.dto";
import { Feedback } from "./entities/feedback.entity";
import { FeedbackStatus } from "./feedback.constant";

@Injectable()
export class FeedbackService {
  constructor(
    @InjectRepository(Feedback) private readonly feedback: Repository<Feedback>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly limits: AuthRateLimitService,
  ) {}

  async submit(dto: CreateFeedbackDto, user: AuthUser | undefined, ip: string) {
    const sender = user
      ? await this.users.findOne({
          where: { id: user.id, is_active: true },
          select: ["id", "full_name", "login_email", "contact_email"],
        })
      : null;
    if (user && !sender)
      throw new UnauthorizedException("Phiên không còn hợp lệ.");
    if (!sender && !dto.sender_name?.trim()) {
      throw new BadRequestException({
        code: "VALIDATION_ERROR",
        message: "Vui lòng nhập tên của bạn.",
        field_errors: { sender_name: ["Vui lòng nhập tên của bạn."] },
      });
    }
    const payload = {
      sender_user_id: sender?.id ?? null,
      sender_name: sender?.full_name ?? dto.sender_name!.trim(),
      sender_email: sender
        ? sender.contact_email || sender.login_email
        : dto.sender_email?.trim().toLowerCase() || null,
      category: dto.category,
      title: dto.title.trim(),
      content: dto.content.trim(),
    };
    const hash = tokenHash(JSON.stringify(payload));
    const previous = await this.feedback.findOneBy({
      request_id: dto.request_id,
    });
    if (previous) {
      if (previous.creation_hash !== hash)
        throw new ConflictException(
          "Mã gửi đã dùng cho nội dung khác. Vui lòng gửi lại.",
        );
      return { received: true };
    }
    if (
      !(await this.limits.consume(
        { scope: "feedback-ip", seconds: 600, limit: 5 },
        ip,
      ))
    ) {
      throw new HttpException(
        {
          code: "FEEDBACK_RATE_LIMITED",
          message:
            "Bạn đã gửi nhiều góp ý gần đây. Vui lòng thử lại sau 10 phút.",
        },
        429,
      );
    }
    if (dto.website?.trim()) return { received: true };
    // A unique request ID makes concurrent submissions and uncertain retries safe.
    await this.feedback
      .createQueryBuilder()
      .insert()
      .into(Feedback)
      .values({
        ...payload,
        request_id: dto.request_id,
        creation_hash: hash,
        status: FeedbackStatus.NEW,
        admin_note: "",
        handled_by_id: null,
      })
      .orIgnore()
      .execute();
    const stored = await this.feedback.findOneByOrFail({
      request_id: dto.request_id,
    });
    if (stored.creation_hash !== hash)
      throw new ConflictException(
        "Mã gửi đã dùng cho nội dung khác. Vui lòng gửi lại.",
      );
    return { received: true };
  }

  async list(query: FeedbackQueryDto) {
    const qb = this.feedback.createQueryBuilder("f");
    if (query.category)
      qb.andWhere("f.category = :category", { category: query.category });
    if (query.status)
      qb.andWhere("f.status = :status", { status: query.status });
    if (query.q) {
      const q = `%${query.q.replace(/[\\%_]/g, "\\$&")}%`;
      qb.andWhere(
        "(f.title ILIKE :q OR f.content ILIKE :q OR f.sender_name ILIKE :q)",
        { q },
      );
    }
    const [rows, total] = await qb
      .orderBy("f.created_at", "DESC")
      .addOrderBy("f.id", "DESC")
      .skip(query.skip)
      .take(query.page_size)
      .getManyAndCount();
    return PaginatedResponse.of(
      rows.map((row) => {
        const { content, admin_note, ...summary } = this.view(row);
        return summary;
      }),
      total,
      query.page,
      query.page_size,
    );
  }

  async detail(id: string) {
    const row = await this.feedback.findOneBy({ id });
    if (!row) throw new NotFoundException("Không tìm thấy góp ý.");
    return this.view(row);
  }

  async update(id: string, dto: UpdateFeedbackDto, adminId: string) {
    const current = await this.feedback.findOneBy({ id });
    if (!current) throw new NotFoundException("Không tìm thấy góp ý.");
    const result = await this.feedback
      .createQueryBuilder()
      .update(Feedback)
      .set({
        status: dto.status,
        admin_note: dto.admin_note ?? current.admin_note,
        handled_by_id: adminId,
        row_version: () => "row_version + 1",
        updated_at: () => "now()",
      })
      .where("id = :id AND row_version = :version", {
        id,
        version: dto.row_version,
      })
      .execute();
    if (!result.affected)
      throw new ConflictException(
        "Góp ý đã được admin khác cập nhật. Vui lòng tải bản mới.",
      );
    return this.detail(id);
  }

  private view(row: Feedback) {
    return {
      id: row.id,
      category: row.category,
      title: row.title,
      content: row.content,
      sender_user_id: row.sender_user_id,
      sender_name: row.sender_name,
      sender_email: row.sender_email,
      status: row.status,
      admin_note: row.admin_note,
      handled_by_id: row.handled_by_id,
      created_at: row.created_at,
      updated_at: row.updated_at,
      row_version: row.row_version,
    };
  }
}
