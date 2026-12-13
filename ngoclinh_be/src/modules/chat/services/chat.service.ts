import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { PaginatedResponse } from '../../../common/response/paginated-response';
import { UserRole } from '../../../common/enums/user-role.enum';
import { User } from '../../users/entities/user.entity';
import { ChatMessagesQueryDto, SendChatMessageDto } from '../dto/chat.dto';
import { ChatConversation } from '../entities/chat-conversation.entity';
import { ChatMessage } from '../entities/chat-message.entity';

export interface ChatUserContext {
  id: string;
  role: UserRole;
  full_name: string;
}

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatConversation)
    private readonly convRepo: Repository<ChatConversation>,
    @InjectRepository(ChatMessage)
    private readonly msgRepo: Repository<ChatMessage>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async listContacts(
    currentUser: ChatUserContext,
    onlineUserIds: Set<string>,
  ) {
    const targetRole =
      currentUser.role === UserRole.TUTOR ? UserRole.ADMIN : UserRole.TUTOR;

    const peers = await this.userRepo.find({
      where: { role: targetRole, is_active: true },
      order: { full_name: 'ASC' },
    });

    if (!peers.length) return [];

    const convs = await this.convRepo.find({
      where:
        currentUser.role === UserRole.TUTOR
          ? { tutor_id: currentUser.id }
          : { admin_id: currentUser.id },
    });

    const convByPeerId = new Map<string, ChatConversation>();
    for (const c of convs) {
      const peerId =
        currentUser.role === UserRole.TUTOR ? c.admin_id : c.tutor_id;
      convByPeerId.set(peerId, c);
    }

    const contacts = await Promise.all(
      peers.map(async (peer) => {
        const conv = convByPeerId.get(peer.id) ?? null;
        let lastMessage: ChatMessage | null = null;
        let unreadCount = 0;

        if (conv) {
          const [latest, unread] = await Promise.all([
            this.msgRepo.findOne({
              where: { conversation_id: conv.id },
              order: { created_at: 'DESC' },
            }),
            this.msgRepo.count({
              where: {
                conversation_id: conv.id,
                sender_id: peer.id,
                read_at: IsNull(),
              },
            }),
          ]);
          lastMessage = latest;
          unreadCount = unread;
        }

        return {
          id: peer.id,
          full_name: peer.full_name,
          username: peer.username,
          role: peer.role,
          avatar_url: peer.avatar_url,
          conversation_id: conv?.id ?? null,
          last_message: lastMessage
            ? {
                id: lastMessage.id,
                content: lastMessage.content,
                attachment_name: lastMessage.attachment_name,
                sender_id: lastMessage.sender_id,
                created_at: lastMessage.created_at,
              }
            : null,
          last_message_at: conv?.last_message_at ?? null,
          unread_count: unreadCount,
          is_online: onlineUserIds.has(peer.id),
        };
      }),
    );

    contacts.sort((a, b) => {
      if (b.unread_count !== a.unread_count) {
        return b.unread_count - a.unread_count;
      }
      const timeA = a.last_message_at
        ? new Date(a.last_message_at).getTime()
        : 0;
      const timeB = b.last_message_at
        ? new Date(b.last_message_at).getTime()
        : 0;
      if (timeB !== timeA) return timeB - timeA;
      return a.full_name.localeCompare(b.full_name, 'vi');
    });

    return contacts;
  }

  private async resolvePair(currentUser: ChatUserContext, peerId: string) {
    if (currentUser.id === peerId) {
      throw new BadRequestException('Không thể nhắn tin cho chính mình');
    }

    const peer = await this.userRepo.findOne({
      where: { id: peerId, is_active: true },
    });
    if (!peer) {
      throw new NotFoundException('Không tìm thấy người nhận');
    }

    if (currentUser.role === peer.role) {
      throw new ForbiddenException(
        'Chỉ hỗ trợ trò chuyện 1:1 giữa Gia sư và Quản trị viên',
      );
    }

    const tutorId =
      currentUser.role === UserRole.TUTOR ? currentUser.id : peer.id;
    const adminId =
      currentUser.role === UserRole.ADMIN ? currentUser.id : peer.id;

    return { tutorId, adminId, peer };
  }

  private async getOrCreateConversation(tutorId: string, adminId: string) {
    const existing = await this.convRepo.findOne({
      where: { tutor_id: tutorId, admin_id: adminId },
    });
    if (existing) return existing;

    try {
      return await this.convRepo.save(
        this.convRepo.create({
          tutor_id: tutorId,
          admin_id: adminId,
          last_message_at: null,
        }),
      );
    } catch {
      const retry = await this.convRepo.findOne({
        where: { tutor_id: tutorId, admin_id: adminId },
      });
      if (retry) return retry;
      throw new BadRequestException('Không thể khởi tạo cuộc trò chuyện');
    }
  }

  async listMessages(
    currentUser: ChatUserContext,
    peerId: string,
    query: ChatMessagesQueryDto,
  ) {
    const { tutorId, adminId } = await this.resolvePair(currentUser, peerId);
    const conv = await this.convRepo.findOne({
      where: { tutor_id: tutorId, admin_id: adminId },
    });

    if (!conv) {
      return {
        conversation_id: null,
        ...PaginatedResponse.of([], 0, query.page, query.page_size),
      };
    }

    const qb = this.msgRepo
      .createQueryBuilder('m')
      .where('m.conversation_id = :convId', { convId: conv.id });

    if (query.q?.trim()) {
      qb.andWhere(
        '(m.content ILIKE :q OR COALESCE(m.attachment_name, \'\') ILIKE :q)',
        { q: `%${query.q.trim()}%` },
      );
    }

    const [itemsDesc, total] = await qb
      .orderBy('m.created_at', 'DESC')
      .skip(query.skip)
      .take(query.page_size)
      .getManyAndCount();

    const items = itemsDesc.reverse();

    return {
      conversation_id: conv.id,
      ...PaginatedResponse.of(items, total, query.page, query.page_size),
    };
  }

  async sendMessage(
    currentUser: ChatUserContext,
    peerId: string,
    dto: SendChatMessageDto,
  ) {
    const content = (dto.content ?? '').trim();
    const hasAttachment = Boolean(dto.attachment_url);

    if (!content && !hasAttachment) {
      throw new BadRequestException(
        'Vui lòng nhập nội dung hoặc đính kèm tệp',
      );
    }

    const { tutorId, adminId } = await this.resolvePair(currentUser, peerId);
    const conv = await this.getOrCreateConversation(tutorId, adminId);

    const saved = await this.msgRepo.save(
      this.msgRepo.create({
        conversation_id: conv.id,
        sender_id: currentUser.id,
        content,
        attachment_url: dto.attachment_url ?? null,
        attachment_key: dto.attachment_key ?? null,
        attachment_name: dto.attachment_name ?? null,
        attachment_mime: dto.attachment_mime ?? null,
        attachment_size: dto.attachment_size ?? null,
        read_at: null,
      }),
    );

    await this.convRepo.update(conv.id, { last_message_at: saved.created_at });

    return {
      conversation_id: conv.id,
      peer_id: peerId,
      message: saved,
    };
  }

  async markRead(currentUser: ChatUserContext, peerId: string) {
    const { tutorId, adminId } = await this.resolvePair(currentUser, peerId);
    const conv = await this.convRepo.findOne({
      where: { tutor_id: tutorId, admin_id: adminId },
    });

    if (!conv) {
      return { conversation_id: null, read_at: null, updated_count: 0 };
    }

    const readAt = new Date();
    const result = await this.msgRepo.update(
      {
        conversation_id: conv.id,
        sender_id: peerId,
        read_at: IsNull(),
      },
      { read_at: readAt },
    );

    return {
      conversation_id: conv.id,
      read_at: readAt,
      updated_count: result.affected ?? 0,
    };
  }

  async getTotalUnreadCount(userId: string, role: UserRole) {
    const convs = await this.convRepo.find({
      where: role === UserRole.TUTOR ? { tutor_id: userId } : { admin_id: userId },
      select: ['id'],
    });
    if (!convs.length) return { unread_count: 0 };

    const unreadCount = await this.msgRepo
      .createQueryBuilder('m')
      .where('m.conversation_id IN (:...convIds)', {
        convIds: convs.map((c) => c.id),
      })
      .andWhere('m.sender_id != :userId', { userId })
      .andWhere('m.read_at IS NULL')
      .getCount();

    return { unread_count: unreadCount };
  }

  async countUnreadForPair(
    conversationId: string,
    senderId: string,
  ): Promise<number> {
    return this.msgRepo.count({
      where: {
        conversation_id: conversationId,
        sender_id: Not(senderId),
        read_at: IsNull(),
      },
    });
  }
}
