import { INestApplication, UnauthorizedException } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { Reflector } from "@nestjs/core";
import request from "supertest";
import { randomUUID } from "crypto";
import { JwtAuthGuard } from "../../src/modules/auth/guards/jwt-auth.guard";
import { JwtStrategy } from "../../src/modules/auth/strategies/jwt.strategy";
import { AuthService } from "../../src/modules/auth/services/auth.service";
import {
  JWT_AUDIENCE,
  JWT_ISSUER,
} from "../../src/modules/auth/constants/auth.constant";
import { RolesGuard } from "../../src/common/guards/roles.guard";
import { createValidationPipe } from "../../src/common/pipes/validation.pipe";
import { HttpExceptionFilter } from "../../src/common/filters/http-exception.filter";
import {
  AdminFeedbackController,
  FeedbackController,
  OptionalFeedbackAuthGuard,
} from "../../src/modules/feedback/feedback.controller";
import { FeedbackService } from "../../src/modules/feedback/feedback.service";

describe("Feedback HTTP validation and authorization", () => {
  let app: INestApplication;
  let jwt: JwtService;
  const secret = "feedback-http-test-secret-with-at-least-32-characters";
  const originalSecret = process.env.JWT_SECRET;
  const tutor = {
    id: randomUUID(),
    role: "tutor",
    login_email: "tutor@example.com",
    session_id: randomUUID(),
  };
  const admin = {
    id: randomUUID(),
    role: "admin",
    login_email: "admin@example.com",
    session_id: randomUUID(),
  };
  const feedbackId = randomUUID();
  const service = {
    submit: jest.fn(),
    list: jest.fn(),
    detail: jest.fn(),
    update: jest.fn(),
  };
  const body = () => ({
    request_id: randomUUID(),
    category: "FEATURE",
    title: "Bộ lọc lịch dạy",
    content: "Mình muốn lọc lịch dạy theo từng học sinh.",
    sender_name: "Người góp ý",
  });
  const token = (user: typeof tutor) =>
    jwt.sign(
      { sub: user.id, sid: user.session_id },
      { issuer: JWT_ISSUER, audience: JWT_AUDIENCE, algorithm: "HS256" },
    );

  beforeAll(async () => {
    process.env.JWT_SECRET = secret;
    const module = await Test.createTestingModule({
      imports: [PassportModule, JwtModule.register({ secret })],
      controllers: [FeedbackController, AdminFeedbackController],
      providers: [
        JwtStrategy,
        JwtAuthGuard,
        RolesGuard,
        OptionalFeedbackAuthGuard,
        { provide: FeedbackService, useValue: service },
        {
          provide: AuthService,
          useValue: {
            validateSession: async (sub: string, sid: string) => {
              const user = [tutor, admin].find(
                (entry) => entry.id === sub && entry.session_id === sid,
              );
              if (!user) throw new UnauthorizedException();
              return user;
            },
          },
        },
      ],
    }).compile();
    app = module.createNestApplication();
    const reflector = app.get(Reflector);
    app.useGlobalGuards(new JwtAuthGuard(reflector), new RolesGuard(reflector));
    app.useGlobalPipes(createValidationPipe());
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
    jwt = app.get(JwtService);
  });
  beforeEach(() => {
    jest.clearAllMocks();
    service.submit.mockResolvedValue({ received: true });
    service.list.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      page_size: 10,
    });
    service.detail.mockResolvedValue({ id: feedbackId });
    service.update.mockResolvedValue({ id: feedbackId, row_version: 2 });
  });
  afterAll(async () => {
    await app?.close();
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
  });

  it("allows guests to submit without granting access to the admin list", async () => {
    await request(app.getHttpServer())
      .post("/feedback")
      .send(body())
      .expect(201)
      .expect(({ body }) => expect(body.data).toEqual({ received: true }));
    expect(service.submit.mock.calls[0][1]).toBeUndefined();
    await request(app.getHttpServer()).get("/admin/feedback").expect(401);
  });
  it("validates a supplied bearer token and uses its session identity", async () => {
    const input = body();
    delete (input as Partial<typeof input>).sender_name;
    await request(app.getHttpServer())
      .post("/feedback")
      .set("Authorization", `Bearer ${token(tutor)}`)
      .send(input)
      .expect(201);
    expect(service.submit.mock.calls[0][1]).toEqual(tutor);
    await request(app.getHttpServer())
      .post("/feedback")
      .set("Authorization", "Bearer forged")
      .send(body())
      .expect(401);
    expect(service.submit).toHaveBeenCalledTimes(1);
  });
  it("rejects forged identity, malformed email and oversized text", async () => {
    for (const extra of [
      { sender_user_id: admin.id },
      { status: "DONE" },
      { sender_email: "not-email" },
      { title: "x".repeat(121) },
      { content: "x".repeat(3001) },
    ]) {
      await request(app.getHttpServer())
        .post("/feedback")
        .send({ ...body(), ...extra })
        .expect(400);
    }
    expect(service.submit).not.toHaveBeenCalled();
  });
  it("denies tutors all admin feedback endpoints", async () => {
    await request(app.getHttpServer())
      .get("/admin/feedback")
      .set("Authorization", `Bearer ${token(tutor)}`)
      .expect(403);
    await request(app.getHttpServer())
      .get(`/admin/feedback/${feedbackId}`)
      .set("Authorization", `Bearer ${token(tutor)}`)
      .expect(403);
    await request(app.getHttpServer())
      .patch(`/admin/feedback/${feedbackId}`)
      .set("Authorization", `Bearer ${token(tutor)}`)
      .send({ status: "DONE", row_version: 1 })
      .expect(403);
    expect(service.list).not.toHaveBeenCalled();
    expect(service.update).not.toHaveBeenCalled();
  });
  it("lets admins filter the list, read a detail and update with a version", async () => {
    const auth = `Bearer ${token(admin)}`;
    await request(app.getHttpServer())
      .get(
        "/admin/feedback?status=NEW&category=FEATURE&page=2&page_size=10&q=lich",
      )
      .set("Authorization", auth)
      .expect(200);
    expect(service.list.mock.calls[0][0]).toMatchObject({
      status: "NEW",
      category: "FEATURE",
      page: 2,
      page_size: 10,
      q: "lich",
    });
    await request(app.getHttpServer())
      .get(`/admin/feedback/${feedbackId}`)
      .set("Authorization", auth)
      .expect(200);
    await request(app.getHttpServer())
      .patch(`/admin/feedback/${feedbackId}`)
      .set("Authorization", auth)
      .send({
        status: "PLANNED",
        admin_note: "Đưa vào kế hoạch",
        row_version: 1,
      })
      .expect(200);
    expect(service.update).toHaveBeenCalledWith(
      feedbackId,
      expect.objectContaining({ row_version: 1, status: "PLANNED" }),
      admin.id,
    );
    await request(app.getHttpServer())
      .patch(`/admin/feedback/${feedbackId}`)
      .set("Authorization", auth)
      .send({ status: "DONE" })
      .expect(400);
    await request(app.getHttpServer())
      .get("/admin/feedback?status=UNKNOWN&page_size=101")
      .set("Authorization", auth)
      .expect(400);
  });
});
