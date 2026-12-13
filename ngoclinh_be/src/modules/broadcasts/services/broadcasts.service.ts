import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { UserRole } from '../../../common/enums/user-role.enum';
import { User } from '../../users/entities/user.entity';
import { CreateBroadcastDto } from '../dto/broadcast.dto';
import {
  AuditAction,
  AuditModuleName,
} from '../../audit/constants/audit.constant';
import { AuditService } from '../../audit/services/audit.service';
import { AdminBroadcastRecipient } from '../entities/admin-broadcast-recipient.entity';
import { AdminBroadcast } from '../entities/admin-broadcast.entity';

@Injectable()
export class BroadcastsService {
  constructor(
    @InjectRepository(AdminBroadcast)
    private readonly broadcastRepo: Repository<AdminBroadcast>,
    @InjectRepository(AdminBroadcastRecipient)
    private readonly recipientRepo: Repository<AdminBroadcastRecipient>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly auditService: AuditService,
  ) {}

  async listTargetTutors() {
    const tutors = await this.userRepo.find({
      where: { role: UserRole.TUTOR, is_active: true },
      order: { full_name: 'ASC' },
    });
    return tutors.map((t) => ({
      id: t.id,
      full_name: t.full_name,
      username: t.username,
      email: t.contact_email ?? '',
      avatar_url: t.avatar_url,
    }));
  }

  async createBroadcast(adminId: string, dto: CreateBroadcastDto) {
    let targetUsers: User[];
    if (dto.target_scope === 'ALL_TUTORS') {
      targetUsers = await this.userRepo.find({
        where: { role: UserRole.TUTOR, is_active: true },
      });
    } else {
      const ids = dto.recipient_ids ?? [];
      if (!ids.length) {
        throw new BadRequestException(
          'Vui lòng chọn ít nhất một tài khoản nhận thông điệp',
        );
      }
      targetUsers = await this.userRepo.find({
        where: { id: In(ids), is_active: true },
      });
    }

    if (!targetUsers.length) {
      throw new BadRequestException('Không có tài khoản nhận hợp lệ');
    }

    const broadcast = await this.broadcastRepo.save(
      this.broadcastRepo.create({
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

    const recipients = targetUsers.map((u) =>
      this.recipientRepo.create({
        broadcast_id: broadcast.id,
        user_id: u.id,
        acknowledged_at: null,
      }),
    );
    await this.recipientRepo.save(recipients);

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
    const broadcasts = await this.broadcastRepo.find({
      where: displayStyle ? { display_style: displayStyle } : undefined,
      order: { created_at: 'DESC' },
    });
    if (!broadcasts.length) return [];

    const recRows = await this.recipientRepo.find({
      where: { broadcast_id: In(broadcasts.map((b) => b.id)) },
    });
    const userIds = Array.from(new Set(recRows.map((r) => r.user_id)));
    const users = userIds.length
      ? await this.userRepo.find({ where: { id: In(userIds) } })
      : [];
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

  async updateAndResend(
    id: string,
    adminId: string,
    dto: CreateBroadcastDto,
  ) {
    const broadcast = await this.broadcastRepo.findOne({ where: { id } });
    if (!broadcast) {
      throw new NotFoundException('Không tìm thấy thông điệp');
    }

    let targetUsers: User[];
    if (dto.target_scope === 'ALL_TUTORS') {
      targetUsers = await this.userRepo.find({
        where: { role: UserRole.TUTOR, is_active: true },
      });
    } else {
      const ids = dto.recipient_ids ?? [];
      if (!ids.length) {
        throw new BadRequestException(
          'Vui lòng chọn ít nhất một tài khoản nhận thông điệp',
        );
      }
      targetUsers = await this.userRepo.find({
        where: { id: In(ids), is_active: true },
      });
    }

    if (!targetUsers.length) {
      throw new BadRequestException('Không có tài khoản nhận hợp lệ');
    }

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
    const saved = await this.broadcastRepo.save(broadcast);

    await this.recipientRepo.delete({ broadcast_id: id });
    const recipients = targetUsers.map((u) =>
      this.recipientRepo.create({
        broadcast_id: saved.id,
        user_id: u.id,
        acknowledged_at: null,
      }),
    );
    await this.recipientRepo.save(recipients);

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
    const broadcast = await this.broadcastRepo.findOne({ where: { id } });
    if (!broadcast) {
      throw new NotFoundException('Không tìm thấy thông điệp');
    }
    broadcast.is_active = isActive;
    const saved = await this.broadcastRepo.save(broadcast);

    const recs = await this.recipientRepo.find({
      where: { broadcast_id: id },
      select: ['user_id'],
    });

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
    const pendingRecs = await this.recipientRepo.find({
      where: { user_id: userId, acknowledged_at: IsNull() },
      order: { created_at: 'DESC' },
    });
    if (!pendingRecs.length) return [];

    const broadcasts = await this.broadcastRepo.find({
      where: {
        id: In(pendingRecs.map((r) => r.broadcast_id)),
        is_active: true,
      },
    });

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
    const broadcast = await this.broadcastRepo.findOne({
      where: { id: broadcastId },
    });
    if (!broadcast) {
      throw new NotFoundException('Không tìm thấy thông điệp');
    }

    if (broadcast.blocking_mode === 'BLOCKING' && broadcast.is_active) {
      throw new ForbiddenException(
        'Thông điệp bắt buộc này chỉ có thể được gỡ bởi Quản trị viên',
      );
    }

    const rec = await this.recipientRepo.findOne({
      where: { broadcast_id: broadcastId, user_id: userId },
    });
    if (!rec) {
      throw new NotFoundException('Bạn không thuộc danh sách nhận thông điệp');
    }

    if (!rec.acknowledged_at) {
      rec.acknowledged_at = new Date();
      await this.recipientRepo.save(rec);
    }

    return { acknowledged: true, acknowledged_at: rec.acknowledged_at };
  }
}
