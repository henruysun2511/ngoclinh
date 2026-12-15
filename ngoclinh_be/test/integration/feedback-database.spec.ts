import { randomUUID } from "crypto";
import { QueryRunner } from "typeorm";
import { ConflictException } from "@nestjs/common";
import source from "../../ormconfig";
import { AuthUser } from "../../src/common/decorators/current-user.decorator";
import { User } from "../../src/modules/users/entities/user.entity";
import { AuthRateLimit } from "../../src/modules/auth/entities/auth-rate-limit.entity";
import { AuthRateLimitRepository } from "../../src/modules/auth/repositories/auth-rate-limit.repository";
import { AuthRateLimitService } from "../../src/modules/auth/services/auth-rate-limit.service";
import { FeedbackService } from "../../src/modules/feedback/feedback.service";
import { Feedback } from "../../src/modules/feedback/entities/feedback.entity";
import { FeedbackQueryDto } from "../../src/modules/feedback/dto/feedback.dto";
import {
  FeedbackCategory,
  FeedbackStatus,
} from "../../src/modules/feedback/feedback.constant";

// Explicit opt-in. All inserts and rate-limit counters are rolled back, even on failure.
const suite = process.env.FEEDBACK_DB_TEST === "1" ? describe : describe.skip;
suite("Feedback PostgreSQL integration", () => {
  let runner: QueryRunner;
  let service: FeedbackService;
  beforeAll(async () => {
    source.setOptions({ logging: false });
    await source.initialize();
    runner = source.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();
    service = new FeedbackService(
      runner.manager.getRepository(Feedback),
      runner.manager.getRepository(User),
      new AuthRateLimitService(
        new AuthRateLimitRepository(
          runner.manager.getRepository(AuthRateLimit),
        ),
      ),
    );
  }, 30000);
  afterAll(async () => {
    if (runner?.isTransactionActive) await runner.rollbackTransaction();
    if (runner && !runner.isReleased) await runner.release();
    if (source.isInitialized) await source.destroy();
  });

  it("persists, deduplicates, filters literally, versions updates and enforces the shared rate limit", async () => {
    const marker = `Integration ${randomUUID()}`;
    const ip = `integration-${randomUUID()}`;
    const dto = {
      request_id: randomUUID(),
      category: FeedbackCategory.FEATURE,
      title: `${marker} 50%_done`,
      content: "Một đề xuất kiểm thử có đủ nội dung.",
      sender_name: "Khách kiểm thử",
      sender_email: "GUEST@example.com",
    };
    expect(await service.submit(dto, undefined, ip)).toEqual({
      received: true,
    });
    await service.submit(dto, undefined, ip);
    const repo = runner.manager.getRepository(Feedback);
    expect(await repo.countBy({ request_id: dto.request_id })).toBe(1);
    const record = await repo.findOneByOrFail({ request_id: dto.request_id });
    expect(record.sender_email).toBe("guest@example.com");
    const admin = await runner.manager
      .getRepository(User)
      .findOneByOrFail({ role: "admin" as User["role"], is_active: true });
    const authUser = { id: admin.id, role: admin.role } as AuthUser;
    const second = {
      ...dto,
      request_id: randomUUID(),
      title: `${marker} 50XXdone`,
      sender_name: "Không được dùng tên này",
      sender_email: "spoof@example.com",
    };
    await service.submit(second, authUser, ip);
    const storedUser = await repo.findOneByOrFail({
      request_id: second.request_id,
    });
    expect(storedUser.sender_name).toBe(admin.full_name);
    expect(storedUser.sender_user_id).toBe(admin.id);
    const literal = await service.list(
      Object.assign(new FeedbackQueryDto(), {
        q: `${marker} 50%_`,
        page_size: 10,
      }),
    );
    expect(literal.total).toBe(1);
    expect(literal.items[0]).not.toHaveProperty("creation_hash");
    expect(literal.items[0]).not.toHaveProperty("request_id");
    expect(literal.items[0]).not.toHaveProperty("content");
    const page = await service.list(
      Object.assign(new FeedbackQueryDto(), {
        q: marker,
        status: FeedbackStatus.NEW,
        category: FeedbackCategory.FEATURE,
        page: 2,
        page_size: 1,
      }),
    );
    expect(page.total).toBe(2);
    expect(page.items).toHaveLength(1);
    const updated = await service.update(
      record.id,
      {
        status: FeedbackStatus.PLANNED,
        admin_note: "Đưa vào kế hoạch.",
        row_version: 1,
      },
      admin.id,
    );
    expect(updated).toMatchObject({
      status: FeedbackStatus.PLANNED,
      admin_note: "Đưa vào kế hoạch.",
      row_version: 2,
      handled_by_id: admin.id,
    });
    await expect(
      service.update(
        record.id,
        { status: FeedbackStatus.DONE, row_version: 1 },
        admin.id,
      ),
    ).rejects.toBeInstanceOf(ConflictException);
    expect((await service.detail(record.id)).status).toBe(
      FeedbackStatus.PLANNED,
    );
    const honeyId = randomUUID();
    await service.submit(
      { ...dto, request_id: honeyId, website: "spam.example" },
      undefined,
      ip,
    );
    expect(await repo.countBy({ request_id: honeyId })).toBe(0);
    await service.submit({ ...dto, request_id: randomUUID() }, undefined, ip);
    await service.submit({ ...dto, request_id: randomUUID() }, undefined, ip);
    await expect(
      service.submit({ ...dto, request_id: randomUUID() }, undefined, ip),
    ).rejects.toMatchObject({ status: 429 });
  }, 30000);
});
