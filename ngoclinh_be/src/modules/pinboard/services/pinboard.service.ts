import {
  BadRequestException,
  HttpStatus,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { createHash, randomUUID } from 'crypto';
import { DataSource, In, IsNull, MoreThanOrEqual } from 'typeorm';
import { AppError } from '../../../common/errors/app.error';
import { StorageService } from '../../../infrastructures/storage/storage.service';
import { NotificationType } from '../../notifications/constants/notifications.constant';
import { NotificationWriterService } from '../../notifications/services/notification-writer.service';
import { PaymentsService } from '../../payments/services/payments.service';
import { Lesson } from '../../schedule/entities/lesson.entity';
import { Student } from '../../students/entities/student.entity';
import { Task } from '../../tasks/entities/task.entity';
import {
  CreatePinboardDto,
  RenamePinboardDto,
  SavePinboardDto,
} from '../dto/pinboard.dto';
import { Pinboard } from '../entities/pinboard.entity';
import { PinboardImage } from '../entities/pinboard-image.entity';

function parseVnDateTime(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const iso = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:00+07:00`;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

function advanceVnDateTime(
  value: string,
  rule: 'daily' | 'weekly' | 'monthly',
  now: Date,
): string {
  let d = parseVnDateTime(value);
  if (!d) return value;
  const step = () => {
    if (!d) return;
    if (rule === 'daily') d = new Date(d.getTime() + 86_400_000);
    else if (rule === 'weekly') d = new Date(d.getTime() + 7 * 86_400_000);
    else {
      const vn = new Date(d.getTime() + 7 * 3_600_000);
      vn.setUTCMonth(vn.getUTCMonth() + 1);
      d = new Date(vn.getTime() - 7 * 3_600_000);
    }
  };
  let guard = 0;
  while (d <= now && guard < 366) {
    step();
    guard += 1;
  }
  const vn = new Date(d.getTime() + 7 * 3_600_000);
  const y = vn.getUTCFullYear();
  const mo = String(vn.getUTCMonth() + 1).padStart(2, '0');
  const da = String(vn.getUTCDate()).padStart(2, '0');
  const h = String(vn.getUTCHours()).padStart(2, '0');
  const mi = String(vn.getUTCMinutes()).padStart(2, '0');
  return `${y}-${mo}-${da}T${h}:${mi}`;
}

@Injectable()
export class PinboardService implements OnModuleInit {
  constructor(
    private readonly db: DataSource,
    private readonly storage: StorageService,
    private readonly notifications: NotificationWriterService,
    private readonly paymentsService: PaymentsService,
  ) {}

  private schemaReady: Promise<void> | null = null;

  async onModuleInit() {
    await this.ensureSchema();
  }

  private ensureSchema(): Promise<void> {
    if (!this.schemaReady) {
      this.schemaReady = (async () => {
        try {
          await this.db.query(
            `ALTER TABLE "pinboards" ADD COLUMN IF NOT EXISTS "title" varchar(120) NOT NULL DEFAULT 'Bảng ghi chú'`,
          );
        } catch (err) {
          console.warn('[PinboardService] add title column failed:', err);
        }
        try {
          await this.db.query(
            `ALTER TABLE "pinboards" DROP CONSTRAINT IF EXISTS "uq_pinboards_user"`,
          );
        } catch {
          // Ignore if not a constraint
        }
        try {
          await this.db.query(`DROP INDEX IF EXISTS "uq_pinboards_user"`);
        } catch {
          // Ignore if already dropped
        }
      })();
    }
    return this.schemaReady;
  }

  private snapshot(row: Pinboard | null) {
    return {
      id: row?.id ?? null,
      title: row?.title ?? 'Bảng ghi chú',
      board: row?.board ?? { bg: 'dots', items: [], strokes: [] },
      row_version: row?.row_version ?? 0,
      updated_at: row?.updated_at ?? null,
    };
  }
  async get(userId: string, boardId?: string) {
    const repo = this.db.getRepository(Pinboard);
    const row = boardId
      ? await repo.findOneBy({ id: boardId, user_id: userId })
      : await repo.findOne({
          where: { user_id: userId },
          order: { updated_at: 'DESC', created_at: 'DESC' },
        });
    if (boardId && !row) {
      throw new NotFoundException('Không tìm thấy bảng ghi chú.');
    }
    return this.snapshot(row);
  }

  async listBoards(userId: string) {
    const rows = await this.db.getRepository(Pinboard).find({
      where: { user_id: userId },
      order: { updated_at: 'DESC', created_at: 'DESC' },
    });
    return rows.map((row) => ({
      id: row.id,
      title: row.title || 'Bảng ghi chú',
      bg: row.board?.bg ?? 'dots',
      items_count: Array.isArray(row.board?.items) ? row.board.items.length : 0,
      updated_at: row.updated_at,
      created_at: row.created_at,
    }));
  }

  async createBoard(userId: string, dto: CreatePinboardDto) {
    const repo = this.db.getRepository(Pinboard);
    const count = await repo.countBy({ user_id: userId });
    const title = dto.title?.trim() || `Bảng ghi chú #${count + 1}`;
    const emptyBoard = { bg: 'dots', items: [], strokes: [] };
    const hash = createHash('sha256')
      .update(JSON.stringify(emptyBoard))
      .digest('hex');
    const saved = await repo.save(
      repo.create({
        user_id: userId,
        title,
        board: emptyBoard,
        request_id: randomUUID(),
        request_hash: hash,
      }),
    );
    return this.snapshot(saved);
  }

  async renameBoard(userId: string, boardId: string, dto: RenamePinboardDto) {
    const repo = this.db.getRepository(Pinboard);
    const row = await repo.findOneBy({ id: boardId, user_id: userId });
    if (!row) throw new NotFoundException('Không tìm thấy bảng ghi chú.');
    row.title = dto.title.trim() || 'Bảng ghi chú';
    const saved = await repo.save(row);
    return this.snapshot(saved);
  }

  async deleteBoard(userId: string, boardId: string) {
    const repo = this.db.getRepository(Pinboard);
    const row = await repo.findOneBy({ id: boardId, user_id: userId });
    if (!row) throw new NotFoundException('Không tìm thấy bảng ghi chú.');
    const candidateIds = [
      ...new Set(
        (row.board?.items ?? [])
          .flatMap((i) => {
            const ids: string[] = [];
            if (
              (i.type === 'photo' || i.type === 'envelope') &&
              i.image_id
            ) {
              ids.push(i.image_id);
            }
            if (i.type === 'music' && i.audio_id) {
              ids.push(i.audio_id);
            }
            return ids;
          }),
      ),
    ];
    await repo.remove(row);
    await this.deleteUnusedImages(userId, candidateIds);
    return { deleted: true, id: boardId };
  }

  private async deleteUnusedImages(userId: string, candidateIds: string[]) {
    if (!candidateIds.length) return;
    const remainingBoards = await this.db
      .getRepository(Pinboard)
      .findBy({ user_id: userId });
    const stillUsed = new Set<string>();
    for (const b of remainingBoards) {
      for (const item of b.board?.items ?? []) {
        if (
          (item.type === 'photo' || item.type === 'envelope') &&
          item.image_id
        ) {
          stillUsed.add(item.image_id);
        }
        if (item.type === 'music' && item.audio_id) {
          stillUsed.add(item.audio_id);
        }
      }
    }
    const toDelete = candidateIds.filter((id) => !stillUsed.has(id));
    if (!toDelete.length) return;
    const imgRepo = this.db.getRepository(PinboardImage);
    const imgs = await imgRepo.findBy({ user_id: userId, id: In(toDelete) });
    for (const img of imgs) {
      if (img.key.includes('/audio/')) {
        await this.storage.deleteAudio(img.key).catch(() => undefined);
      } else {
        await this.storage.deleteImage(img.key).catch(() => undefined);
      }
    }
    await imgRepo.delete({ user_id: userId, id: In(toDelete) });
  }

  async deleteImage(userId: string, imageId: string) {
    const imgRepo = this.db.getRepository(PinboardImage);
    const img = await imgRepo.findOneBy({ id: imageId, user_id: userId });
    if (!img) return { deleted: false, id: imageId };
    if (img.key.includes('/audio/')) {
      await this.storage.deleteAudio(img.key).catch(() => undefined);
    } else {
      await this.storage.deleteImage(img.key).catch(() => undefined);
    }
    await imgRepo.remove(img);
    return { deleted: true, id: imageId };
  }

  async getContext(userId: string) {
    const windowStart = new Date();
    windowStart.setDate(windowStart.getDate() - 14);
    windowStart.setHours(0, 0, 0, 0);

    const [students, lessons, tasks, debtList] = await Promise.all([
      this.db.getRepository(Student).find({
        where: { user_id: userId },
        order: { full_name: 'ASC' },
        take: 100,
        select: ['id', 'full_name', 'class_name', 'subject'],
      }),
      this.db.getRepository(Lesson).find({
        where: { user_id: userId, start_at: MoreThanOrEqual(windowStart) },
        order: { start_at: 'ASC' },
        take: 30,
        select: ['id', 'student_id', 'start_at', 'end_at', 'status'],
      }),
      this.db.getRepository(Task).find({
        where: { user_id: userId, deleted_at: IsNull(), archived_at: IsNull() },
        order: { created_at: 'DESC' },
        take: 25,
        select: ['id', 'title', 'status', 'priority', 'due_at', 'student_id'],
      }),
      this.paymentsService
        .listDebts(userId, { page: 1, page_size: 100, skip: 0 })
        .catch(() => ({
          items: [] as Array<{
            student_id: string;
            student_name: string;
            balance: number;
            status: string;
          }>,
          summary: { total_balance: 0, overdue_count: 0 },
        })),
    ]);

    const studentMap = new Map(students.map((s) => [s.id, s.full_name]));

    const debtByStudent = new Map<
      string,
      { student_id: string; student_name: string; remaining_amount: number }
    >();
    for (const d of debtList.items) {
      if (d.balance <= 0) continue;
      const existing = debtByStudent.get(d.student_id);
      if (existing) {
        existing.remaining_amount += d.balance;
      } else {
        debtByStudent.set(d.student_id, {
          student_id: d.student_id,
          student_name: d.student_name || studentMap.get(d.student_id) || 'Học sinh',
          remaining_amount: d.balance,
        });
      }
    }

    return {
      students,
      sessions: lessons.map((l) => ({
        id: l.id,
        student_id: l.student_id,
        student_name: studentMap.get(l.student_id) || 'Học sinh',
        start_at: l.start_at.toISOString(),
        end_at: l.end_at.toISOString(),
        status: l.status,
      })),
      debts: Array.from(debtByStudent.values()).sort(
        (a, b) => b.remaining_amount - a.remaining_amount,
      ),
      total_debt: debtList.summary.total_balance,
      tasks: tasks.map((t) => ({
        id: t.id,
        title: t.title,
        status: t.status,
        priority: t.priority,
        due_at: t.due_at ? t.due_at.toISOString() : null,
        student_name: t.student_id ? (studentMap.get(t.student_id) ?? null) : null,
      })),
    };
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async processDueReminders(): Promise<void> {
    const now = new Date();
    const rows = await this.db
      .createQueryBuilder(Pinboard, 'p')
      .where("jsonb_path_exists(p.board, '$.items[*] ? (@.type == \"reminder\")')")
      .getMany()
      .catch(() => this.db.getRepository(Pinboard).find());

    for (const row of rows) {
      const board = row.board;
      if (!Array.isArray(board?.items)) continue;
      let changed = false;

      const updatedItems = await Promise.all(
        board.items.map(async (item) => {
          if (item.type !== 'reminder' || typeof item.remind_at !== 'string') {
            return item;
          }
          const scheduledAt = parseVnDateTime(item.remind_at);
          if (!scheduledAt || scheduledAt > now) return item;

          const title = item.title?.trim() || 'Nhắc việc';
          const text =
            item.text?.trim() ||
            'Đến giờ thực hiện nhắc việc trên Góc ghi chú.';
          const repeat =
            item.repeat_rule === 'daily' ||
            item.repeat_rule === 'weekly' ||
            item.repeat_rule === 'monthly'
              ? item.repeat_rule
              : 'none';

          await this.notifications.write({
            user_id: row.user_id,
            type: NotificationType.PINBOARD_REMINDER,
            scheduled_at: scheduledAt,
            dedup_key: `pinboard:${item.id}:${item.remind_at}`,
            title: `📌 ${title}`,
            body: text,
          });

          if (repeat !== 'none') {
            changed = true;
            return {
              ...item,
              remind_at: advanceVnDateTime(item.remind_at, repeat, now),
            };
          }
          return item;
        }),
      );

      if (changed) {
        await this.db.getRepository(Pinboard).update(
          { id: row.id },
          { board: { ...board, items: updatedItems } },
        );
      }
    }
  }
  async save(userId: string, dto: SavePinboardDto) {
    const hash = createHash('sha256')
      .update(JSON.stringify(dto.board))
      .digest('hex');
    return this.db.transaction(async (manager) => {
      // Serializes first creation and updates from tabs/devices for this owner.
      await manager.query(
        'SELECT pg_advisory_xact_lock(hashtextextended($1,0))',
        [`pinboard:${userId}`],
      );
      const repo = manager.getRepository(Pinboard);
      let row = dto.board_id
        ? await repo.findOneBy({ id: dto.board_id, user_id: userId })
        : await repo.findOne({
            where: { user_id: userId },
            order: { updated_at: 'DESC', created_at: 'DESC' },
          });
      if (dto.board_id && !row) {
        throw new NotFoundException('Không tìm thấy bảng ghi chú.');
      }
      if (row?.request_id === dto.request_id && row.request_hash === hash)
        return this.snapshot(row);
      if (
        (row?.row_version ?? 0) !== dto.row_version ||
        row?.request_id === dto.request_id
      )
        throw new AppError({
          code: 'PINBOARD_VERSION_CONFLICT',
          message:
            'Bảng đã thay đổi trên thiết bị khác. Hãy sao lưu thay đổi hiện tại rồi tải bản mới.',
          statusCode: HttpStatus.CONFLICT,
        });
      const ids = [
        ...new Set(
          dto.board.items.flatMap((i) => {
            const list: string[] = [];
            if ((i.type === 'photo' || i.type === 'envelope') && i.image_id) {
              list.push(i.image_id);
            }
            if (i.type === 'music' && i.audio_id) {
              list.push(i.audio_id);
            }
            return list;
          }),
        ),
      ];
      const images = ids.length
        ? await manager
            .getRepository(PinboardImage)
            .findBy({ user_id: userId, id: In(ids) })
        : [];
      if (images.length !== ids.length)
        throw new BadRequestException(
          'Tệp đính kèm không tồn tại hoặc không thuộc tài khoản này.',
        );
      const board = {
        bg: dto.board.bg,
        strokes: dto.board.strokes ?? [],
        connections: dto.board.connections ?? [],
        items: dto.board.items.map((item) => {
          if (item.x + item.w > 10000 || item.y + item.h > 10000)
            throw new BadRequestException('Giấy vượt quá giới hạn bảng.');
          const hasImage = item.type === 'photo' || item.type === 'envelope';
          const image =
            hasImage && item.image_id
              ? images.find((img) => img.id === item.image_id)
              : undefined;
          const audio =
            item.type === 'music' && item.audio_id
              ? images.find((img) => img.id === item.audio_id)
              : undefined;
          return {
            ...item,
            image: hasImage ? (image?.url ?? '') : '',
            image_id: hasImage ? (image?.id ?? null) : null,
            audio_url: item.type === 'music' ? (audio?.url ?? '') : undefined,
            audio_id: item.type === 'music' ? (audio?.id ?? null) : undefined,
          };
        }),
      };
      row = await repo.save(
        repo.create({
          ...row,
          user_id: userId,
          board,
          request_id: dto.request_id,
          request_hash: hash,
        }),
      );
      return this.snapshot(row);
    });
  }
  async upload(userId: string, file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Vui lòng chọn ảnh.');
    const b = file.buffer;
    const jpeg =
      b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    const png =
      b.length >= 8 &&
      b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const webp =
      b.length >= 12 &&
      b.toString('ascii', 0, 4) === 'RIFF' &&
      b.toString('ascii', 8, 12) === 'WEBP';
    if (
      !(
        (jpeg && file.mimetype === 'image/jpeg') ||
        (png && file.mimetype === 'image/png') ||
        (webp && file.mimetype === 'image/webp')
      ) ||
      file.size > 5 * 1024 * 1024
    )
      throw new BadRequestException(
        'Chỉ hỗ trợ ảnh JPG, PNG, WebP hợp lệ, tối đa 5 MB.',
      );
    const uploaded = await this.storage.uploadImage(file, userId);
    try {
      const repo = this.db.getRepository(PinboardImage);
      const image = await repo.save(
        repo.create({ user_id: userId, key: uploaded.key, url: uploaded.url }),
      );
      return { id: image.id, url: image.url };
    } catch (error) {
      await this.storage.deleteImage(uploaded.key).catch(() => undefined);
      throw error;
    }
  }

  async uploadAudio(userId: string, file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Vui lòng chọn file âm thanh.');
    const allowedMimes = [
      'audio/mpeg',
      'audio/mp3',
      'audio/wav',
      'audio/x-wav',
      'audio/wave',
      'audio/ogg',
      'audio/mp4',
      'audio/x-m4a',
      'audio/aac',
      'audio/webm',
    ];
    if (
      (!allowedMimes.includes(file.mimetype) &&
        !file.mimetype.startsWith('audio/')) ||
      file.size > 15 * 1024 * 1024
    ) {
      throw new BadRequestException(
        'Chỉ hỗ trợ file âm thanh hợp lệ (MP3, WAV, M4A, OGG, AAC), tối đa 15 MB.',
      );
    }
    const uploaded = await this.storage.uploadAudio(file, userId);
    try {
      const repo = this.db.getRepository(PinboardImage);
      const audio = await repo.save(
        repo.create({ user_id: userId, key: uploaded.key, url: uploaded.url }),
      );
      return {
        id: audio.id,
        url: audio.url,
        name: file.originalname || 'audio.mp3',
      };
    } catch (error) {
      await this.storage.deleteAudio(uploaded.key).catch(() => undefined);
      throw error;
    }
  }
}
