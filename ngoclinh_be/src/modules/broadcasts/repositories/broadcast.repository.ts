import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { AdminBroadcastRecipient } from '../entities/admin-broadcast-recipient.entity';
import { AdminBroadcast } from '../entities/admin-broadcast.entity';

@Injectable()
export class BroadcastRepository {
  constructor(
    @InjectRepository(AdminBroadcast)
    private readonly broadcasts: Repository<AdminBroadcast>,
    @InjectRepository(AdminBroadcastRecipient)
    private readonly recipients: Repository<AdminBroadcastRecipient>,
  ) {}

  createBroadcast(data: Partial<AdminBroadcast>): AdminBroadcast {
    return this.broadcasts.create(data);
  }

  saveBroadcast(entity: AdminBroadcast): Promise<AdminBroadcast> {
    return this.broadcasts.save(entity);
  }

  findBroadcastById(id: string): Promise<AdminBroadcast | null> {
    return this.broadcasts.findOne({ where: { id } });
  }

  findAllBroadcasts(displayStyle?: 'POPUP' | 'MINI_MARQUEE'): Promise<AdminBroadcast[]> {
    return this.broadcasts.find({
      where: displayStyle ? { display_style: displayStyle } : undefined,
      order: { created_at: 'DESC' },
    });
  }

  findActiveBroadcastsByIds(ids: string[]): Promise<AdminBroadcast[]> {
    if (!ids.length) return Promise.resolve([]);
    return this.broadcasts.find({ where: { id: In(ids), is_active: true } });
  }

  createRecipient(
    data: Partial<AdminBroadcastRecipient>,
  ): AdminBroadcastRecipient {
    return this.recipients.create(data);
  }

  saveRecipients(
    entities: AdminBroadcastRecipient[],
  ): Promise<AdminBroadcastRecipient[]> {
    return this.recipients.save(entities);
  }

  saveRecipient(
    entity: AdminBroadcastRecipient,
  ): Promise<AdminBroadcastRecipient> {
    return this.recipients.save(entity);
  }

  findRecipientsByBroadcastId(
    broadcastId: string,
  ): Promise<AdminBroadcastRecipient[]> {
    return this.recipients.find({ where: { broadcast_id: broadcastId } });
  }

  findRecipientsByBroadcastIds(
    broadcastIds: string[],
  ): Promise<AdminBroadcastRecipient[]> {
    if (!broadcastIds.length) return Promise.resolve([]);
    return this.recipients.find({ where: { broadcast_id: In(broadcastIds) } });
  }

  deleteRecipientsByBroadcastId(broadcastId: string) {
    return this.recipients.delete({ broadcast_id: broadcastId });
  }

  findPendingRecipientsForUser(
    userId: string,
  ): Promise<AdminBroadcastRecipient[]> {
    return this.recipients.find({
      where: { user_id: userId, acknowledged_at: IsNull() },
      order: { created_at: 'DESC' },
    });
  }

  findRecipient(
    broadcastId: string,
    userId: string,
  ): Promise<AdminBroadcastRecipient | null> {
    return this.recipients.findOne({
      where: { broadcast_id: broadcastId, user_id: userId },
    });
  }
}
