import {
  BadRequestException,
  ConflictException,
  HttpException,
} from "@nestjs/common";
import { randomUUID } from "crypto";
import { Repository } from "typeorm";
import { FeedbackService } from "../../src/modules/feedback/feedback.service";
import { Feedback } from "../../src/modules/feedback/entities/feedback.entity";
import {
  FeedbackCategory,
  FeedbackStatus,
} from "../../src/modules/feedback/feedback.constant";
import { AuthRateLimitService } from "../../src/modules/auth/services/auth-rate-limit.service";
import { User } from "../../src/modules/users/entities/user.entity";
import { AuthUser } from "../../src/common/decorators/current-user.decorator";

describe("Feedback submission guarantees", () => {
  const rows = new Map<string, Feedback>();
  let values: Partial<Feedback>;
  const builder = {
    insert: () => builder,
    into: () => builder,
    values: (input: Partial<Feedback>) => {
      values = input;
      return builder;
    },
    orIgnore: () => builder,
    execute: async () => {
      if (!rows.has(values.request_id!))
        rows.set(
          values.request_id!,
          Object.assign(new Feedback(), values, {
            id: randomUUID(),
            row_version: 1,
            created_at: new Date(),
            updated_at: new Date(),
          }),
        );
    },
  };
  const repo = {
    findOneBy: jest.fn(
      async ({ request_id }: { request_id: string }) =>
        rows.get(request_id) ?? null,
    ),
    findOneByOrFail: async ({ request_id }: { request_id: string }) =>
      rows.get(request_id)!,
    createQueryBuilder: () => builder,
  };
  const users = { findOne: jest.fn() };
  const limits = { consume: jest.fn() };
  const service = new FeedbackService(
    repo as unknown as Repository<Feedback>,
    users as unknown as Repository<User>,
    limits as unknown as AuthRateLimitService,
  );
  const input = () => ({
    request_id: randomUUID(),
    category: FeedbackCategory.FEATURE,
    title: "Bộ lọc lịch",
    content: "Đề xuất lọc lịch theo từng học sinh.",
    sender_name: "Khách",
    sender_email: "guest@example.com",
  });
  beforeEach(() => {
    rows.clear();
    jest.clearAllMocks();
    limits.consume.mockResolvedValue(true);
  });

  it("deduplicates retries and concurrent submissions without exposing the saved record", async () => {
    const dto = input();
    const result = await Promise.all([
      service.submit(dto, undefined, "ip"),
      service.submit(dto, undefined, "ip"),
    ]);
    expect(result).toEqual([{ received: true }, { received: true }]);
    expect(rows.size).toBe(1);
    await service.submit(dto, undefined, "ip");
    expect(rows.size).toBe(1);
    expect(limits.consume).toHaveBeenCalledTimes(2);
    await expect(
      service.submit({ ...dto, title: "Nội dung khác" }, undefined, "ip"),
    ).rejects.toBeInstanceOf(ConflictException);
  });
  it("takes authenticated sender details from the database, not the form", async () => {
    users.findOne.mockResolvedValue({
      id: "user-id",
      full_name: "Tên trong tài khoản",
      contact_email: "account@example.com",
      login_email: "login@example.com",
    });
    await service.submit(input(), { id: "user-id" } as AuthUser, "ip");
    expect([...rows.values()][0]).toMatchObject({
      sender_user_id: "user-id",
      sender_name: "Tên trong tài khoản",
      sender_email: "account@example.com",
      status: FeedbackStatus.NEW,
    });
  });
  it("requires a guest name, rate limits submissions and discards honeypot content", async () => {
    await expect(
      service.submit({ ...input(), sender_name: " " }, undefined, "ip"),
    ).rejects.toBeInstanceOf(BadRequestException);
    limits.consume.mockResolvedValueOnce(false);
    await expect(
      service.submit(input(), undefined, "ip"),
    ).rejects.toBeInstanceOf(HttpException);
    await service.submit(
      { ...input(), website: "spam.example" },
      undefined,
      "ip",
    );
    expect(rows.size).toBe(0);
  });
});
