import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { PaginatedResponse } from '../../../common/response/paginated-response';
import { User } from '../../users/entities/user.entity';
import { AuditAction, AuditModuleName } from '../constants/audit.constant';
import { AuditQueryDto } from '../dto/request/audit-query.dto';
import { AuditLog } from '../entities/audit-log.entity';

const SENSITIVE_KEYS = new Set([
  'password',
  'password_hash',
  'token',
  'access_token',
  'refresh_token',
  'otp',
  'secret',
  'reset_token',
]);

function sanitizePayload(
  data?: Record<string, unknown> | null,
): Record<string, unknown> | null {
  if (!data) return null;
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(data)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) continue;
    if (val instanceof Date) {
      out[key] = val.toISOString();
    } else {
      out[key] = val;
    }
  }
  return out;
}

export interface RecordAuditInput {
  actor_id?: string | null;
  actor_name?: string | null;
  actor_role?: string | null;
  module: AuditModuleName;
  action: AuditAction;
  entity_type: string;
  entity_id?: string | null;
  summary: string;
  before_data?: Record<string, unknown> | null;
  after_data?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepo: Repository<AuditLog>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async record(input: RecordAuditInput, manager?: EntityManager): Promise<void> {
    try {
      const repo = manager ? manager.getRepository(AuditLog) : this.auditRepo;
      const uRepo = manager ? manager.getRepository(User) : this.userRepo;

      let actorName = input.actor_name ?? null;
      let actorRole = input.actor_role ?? null;
      if (input.actor_id && (!actorName || !actorRole)) {
        const actor = await uRepo.findOne({
          where: { id: input.actor_id },
          select: ['id', 'full_name', 'role'],
        });
        if (actor) {
          actorName = actorName ?? actor.full_name;
          actorRole = actorRole ?? actor.role;
        }
      }

      const entity = repo.create({
        actor_id: input.actor_id ?? null,
        actor_name: actorName,
        actor_role: actorRole,
        module: input.module,
        action: input.action,
        entity_type: input.entity_type,
        entity_id: input.entity_id ?? null,
        summary: input.summary.slice(0, 500),
        before_data: sanitizePayload(input.before_data),
        after_data: sanitizePayload(input.after_data),
        metadata: input.metadata ?? null,
      });

      await repo.save(entity);
    } catch (error) {
      this.logger.warn(
        `Failed to record audit log (${input.module}.${input.action}): ${
          error instanceof Error ? error.message : 'unknown'
        }`,
      );
      if (manager) throw error;
    }
  }

  async findAll(query: AuditQueryDto) {
    const qb = this.auditRepo.createQueryBuilder('a');

    if (query.q?.trim()) {
      const q = `%${query.q.trim().replace(/[!%_]/g, '!$&')}%`;
      qb.andWhere(
        "(a.summary ILIKE :q ESCAPE '!' OR COALESCE(a.actor_name, '') ILIKE :q ESCAPE '!' OR COALESCE(a.entity_id, '') ILIKE :q ESCAPE '!')",
        { q },
      );
    }
    if (query.module) {
      qb.andWhere('a.module = :module', { module: query.module });
    }
    if (query.action) {
      qb.andWhere('a.action = :action', { action: query.action });
    }
    if (query.actor_id) {
      qb.andWhere('a.actor_id = :actorId', { actorId: query.actor_id });
    }
    if (query.entity_type) {
      qb.andWhere('a.entity_type = :entityType', {
        entityType: query.entity_type,
      });
    }
    if (query.from) {
      qb.andWhere('a.created_at >= :from', {
        from: `${query.from}T00:00:00+07:00`,
      });
    }
    if (query.to) {
      qb.andWhere('a.created_at <= :to', {
        to: `${query.to}T23:59:59.999+07:00`,
      });
    }

    const total = await qb.getCount();
    const items = await qb
      .orderBy('a.created_at', 'DESC')
      .addOrderBy('a.id', 'DESC')
      .offset(query.skip)
      .limit(query.page_size)
      .getMany();

    return PaginatedResponse.of(items, total, query.page, query.page_size);
  }

  async findOne(id: string) {
    const item = await this.auditRepo.findOne({ where: { id } });
    if (!item) {
      throw new NotFoundException('Không tìm thấy bản ghi nhật ký');
    }
    return item;
  }

  async listActors() {
    const users = await this.userRepo.find({
      select: ['id', 'full_name', 'username', 'role'],
      order: { full_name: 'ASC' },
    });
    return users;
  }
}
