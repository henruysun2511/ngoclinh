import { Injectable } from '@nestjs/common';
import {
  AuditAction,
  AuditModuleName,
} from '../../audit/constants/audit.constant';
import { AuditService } from '../../audit/services/audit.service';
import { User } from '../../users/entities/user.entity';
import { UsersService } from '../../users/services/users.service';
import { CreateBroadcastDto } from '../dto/broadcast.dto';
import { AdminBroadcastRecipient } from '../entities/admin-broadcast-recipient.entity';
import {
  BroadcastBlockingAcknowledgeException,
  BroadcastNotFoundException,
  BroadcastRecipientNotFoundException,
  EmptyBroadcastRecipientsException,
  InvalidBroadcastRecipientsException,
} from '../exceptions/broadcast.exception';
import { BroadcastRepository } from '../repositories/broadcast.repository';

@Injectable()
export class BroadcastsService {
  constructor(
    private readonly repo: BroadcastRepository,
    private readonly usersService: UsersService,
    private readonly auditService: AuditService,
  ) {}

  private async resolveTargetUsers(dto: CreateBroadcastDto): Promise<User[]> {
    let targetUsers: User[];
    if (dto.target_scope === 'ALL_TUTORS') {
      targetUsers = await this.usersService.listActiveTutors();
    } else {
      const ids = dto.recipient_ids ?? [];
      if (!ids.length) throw new EmptyBroadcastRecipientsException();
      targetUsers = await this.usersService.findActiveByIds(ids);
    }
    if (!targetUsers.length) throw new InvalidBroadcastRecipientsException();
    return targetUsers;
  }

  async listTargetTutors() {
    const tutors = await this.usersService.listActiveTutors();
    return tutors.map((t) => ({
      id: t.id,
      full_name: t.full_name,
      username: t.username,
      email: t.contact_email ?? '',
      avatar_url: t.avatar_url,
    }));
  }

  async createBroadcast(adminId: string, dto: CreateBroadcastDto) {
    const targetUsers = await this.resolveTargetUsers(dto);

    const broadcast = await this.repo.saveBroadcast(
      this.repo.createBroadcast({
        created_by: adminId,
        tone: dto.tone,
        kind: dto.kind,
        blocking_mode: dto.blocking_mode,
        target_scope: dto.target_scope,
        display_style: dto.display_style ?? 'POPUP',
        motion_direction: dto.motion_direction ?? 'LEFT_TO_RIGHT',
        sender_name: dto.sender_name,
        sender_role: dto.sender_role || 'Quản trị hệ thống',
        sender_avatar_url: dto.sender_avatar_url ?? null,
        title: dto.title,
        message: dto.message,
        signature: dto.signature ?? null,
        image_url: dto.image_url ?? null,
        image_key: dto.image_key ?? null,
        is_active: true,
      }),
    );

    await this.repo.saveRecipients(
      targetUsers.map((u) =>
        this.repo.createRecipient({
          broadcast_id: broadcast.id,
          user_id: u.id,
          acknowledged_at: null,
        }),
      ),
    );

    await this.auditService.record({
      actor_id: adminId,
      module: AuditModuleName.BROADCASTS,
      action: AuditAction.BROADCAST,
      entity_type: 'admin_broadcast',
      entity_id: broadcast.id,
      summary: `Gửi thông điệp "${broadcast.title}" tới ${targetUsers.length} tài khoản`,
      after_data: {
        display_style: broadcast.display_style,
        blocking_mode: broadcast.blocking_mode,
        target_scope: broadcast.target_scope,
        recipient_count: targetUsers.length,
      },
    });

    return {
      broadcast,
      recipient_user_ids: targetUsers.map((u) => u.id),
    };
  }

  async listHistory(displayStyle?: 'POPUP' | 'MINI_MARQUEE') {
    const broadcasts = await this.repo.findAllBroadcasts(displayStyle);
    if (!broadcasts.length) return [];

    const recRows = await this.repo.findRecipientsByBroadcastIds(
      broadcasts.map((b) => b.id),
    );
    const userIds = Array.from(new Set(recRows.map((r) => r.user_id)));
    const users = await this.usersService.findByIds(userIds);
    const userMap = new Map(users.map((u) => [u.id, u]));

    const recByBroadcast = new Map<string, AdminBroadcastRecipient[]>();
    for (const r of recRows) {
      const list = recByBroadcast.get(r.broadcast_id) ?? [];
      list.push(r);
      recByBroadcast.set(r.broadcast_id, list);
    }

    return broadcasts.map((b) => {
      const list = recByBroadcast.get(b.id) ?? [];
      const acknowledgedCount = list.filter((r) => r.acknowledged_at).length;
      return {
        ...b,
        recipient_count: list.length,
        acknowledged_count: acknowledgedCount,
        recipients: list.map((r) => {
          const u = userMap.get(r.user_id);
          return {
            user_id: r.user_id,
            full_name: u?.full_name ?? 'Gia sư',
            acknowledged_at: r.acknowledged_at,
          };
        }),
      };
    });
  }

  async updateAndResend(id: string, adminId: string, dto: CreateBroadcastDto) {
    const broadcast = await this.repo.findBroadcastById(id);
    if (!broadcast) throw new BroadcastNotFoundException();

    const targetUsers = await this.resolveTargetUsers(dto);

    Object.assign(broadcast, {
      tone: dto.tone,
      kind: dto.kind,
      blocking_mode: dto.blocking_mode,
      target_scope: dto.target_scope,
      display_style: dto.display_style ?? broadcast.display_style,
      motion_direction: dto.motion_direction ?? broadcast.motion_direction,
      sender_name: dto.sender_name,
      sender_role: dto.sender_role || 'Quản trị hệ thống',
      sender_avatar_url: dto.sender_avatar_url ?? null,
      title: dto.title,
      message: dto.message,
      signature: dto.signature ?? null,
      image_url: dto.image_url ?? null,
      image_key: dto.image_key ?? null,
      is_active: true,
    });
    const saved = await this.repo.saveBroadcast(broadcast);

    await this.repo.deleteRecipientsByBroadcastId(id);
    await this.repo.saveRecipients(
      targetUsers.map((u) =>
        this.repo.createRecipient({
          broadcast_id: saved.id,
          user_id: u.id,
          acknowledged_at: null,
        }),
      ),
    );

    await this.auditService.record({
      actor_id: adminId,
      module: AuditModuleName.BROADCASTS,
      action: AuditAction.UPDATE,
      entity_type: 'admin_broadcast',
      entity_id: saved.id,
      summary: `Cập nhật & gửi lại thông điệp "${saved.title}" tới ${targetUsers.length} tài khoản`,
      after_data: {
        display_style: saved.display_style,
        blocking_mode: saved.blocking_mode,
        target_scope: saved.target_scope,
        recipient_count: targetUsers.length,
      },
    });

    return {
      broadcast: saved,
      recipient_user_ids: targetUsers.map((u) => u.id),
    };
  }

  async toggleActive(id: string, isActive: boolean) {
    const broadcast = await this.repo.findBroadcastById(id);
    if (!broadcast) throw new BroadcastNotFoundException();
    broadcast.is_active = isActive;
    const saved = await this.repo.saveBroadcast(broadcast);

    const recs = await this.repo.findRecipientsByBroadcastId(id);

    await this.auditService.record({
      actor_id: broadcast.created_by,
      module: AuditModuleName.BROADCASTS,
      action: AuditAction.STATUS_CHANGE,
      entity_type: 'admin_broadcast',
      entity_id: saved.id,
      summary: `${isActive ? 'Bật lại' : 'Thu hồi'} thông điệp "${saved.title}"`,
      before_data: { is_active: !isActive },
      after_data: { is_active: isActive },
    });

    return {
      broadcast: saved,
      recipient_user_ids: recs.map((r) => r.user_id),
    };
  }

  async listActiveForUser(userId: string) {
    const pendingRecs = await this.repo.findPendingRecipientsForUser(userId);
    if (!pendingRecs.length) return [];

    const broadcasts = await this.repo.findActiveBroadcastsByIds(
      pendingRecs.map((r) => r.broadcast_id),
    );

    broadcasts.sort((a, b) => {
      if (a.blocking_mode !== b.blocking_mode) {
        return a.blocking_mode === 'BLOCKING' ? -1 : 1;
      }
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });

    return broadcasts;
  }

  async acknowledge(broadcastId: string, userId: string) {
    const broadcast = await this.repo.findBroadcastById(broadcastId);
    if (!broadcast) throw new BroadcastNotFoundException();

    if (broadcast.blocking_mode === 'BLOCKING' && broadcast.is_active) {
      throw new BroadcastBlockingAcknowledgeException();
    }

    const rec = await this.repo.findRecipient(broadcastId, userId);
    if (!rec) throw new BroadcastRecipientNotFoundException();

    if (!rec.acknowledged_at) {
      rec.acknowledged_at = new Date();
      await this.repo.saveRecipient(rec);
    }

    return { acknowledged: true, acknowledged_at: rec.acknowledged_at };
  }
}
