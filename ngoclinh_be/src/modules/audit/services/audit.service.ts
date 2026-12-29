import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { PaginatedResponse } from '../../../common/response/paginated-response';
import { UsersService } from '../../users/services/users.service';
import { AuditAction, AuditModuleName } from '../constants/audit.constant';
import { AuditQueryDto } from '../dto/request/audit-query.dto';
import { AuditLogNotFoundException } from '../exceptions/audit.exception';
import { AuditLogRepository } from '../repositories/audit-log.repository';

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
    out[key] = val instanceof Date ? val.toISOString() : val;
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
    private readonly auditRepo: AuditLogRepository,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
  ) {}

  async record(input: RecordAuditInput, manager?: EntityManager): Promise<void> {
    try {
      let actorName = input.actor_name ?? null;
      let actorRole = input.actor_role ?? null;
      if (input.actor_id && (!actorName || !actorRole)) {
        const actor = await this.usersService.findActorSummary(
          input.actor_id,
          manager,
        );
        if (actor) {
          actorName = actorName ?? actor.full_name;
          actorRole = actorRole ?? actor.role;
        }
      }

      await this.auditRepo.createAndSave(
        {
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
        },
        manager,
      );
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
    const [items, total] = await this.auditRepo.findList(query);
    return PaginatedResponse.of(items, total, query.page, query.page_size);
  }

  async findOne(id: string) {
    const item = await this.auditRepo.findById(id);
    if (!item) throw new AuditLogNotFoundException();
    return item;
  }

  listActors() {
    return this.usersService.listActorSummaries();
  }
}
