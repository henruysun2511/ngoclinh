import { forwardRef, Inject, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { isAllowedOrigin } from '../../../common/utils/origin.util';
import { UserRole } from '../../../common/enums/user-role.enum';
import { UsersService } from '../../users/services/users.service';
import { SendChatMessageDto } from '../dto/chat.dto';
import { ChatService, type ChatUserContext } from '../services/chat.service';

interface AuthedSocket extends Socket {
  data: {
    user?: ChatUserContext;
  };
}

@WebSocketGateway({
  namespace: '/chat',
  cors: {
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      if (!origin || isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed'), false);
    },
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);
  private readonly onlineSockets = new Map<string, Set<string>>();

  constructor(
    private readonly jwtService: JwtService,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    private readonly chatService: ChatService,
  ) {}

  getOnlineUserIds(): Set<string> {
    return new Set(this.onlineSockets.keys());
  }

  private extractToken(client: Socket): string | null {
    const authToken = client.handshake.auth?.token;
    if (typeof authToken === 'string' && authToken.trim()) {
      return authToken.trim();
    }
    const header = client.handshake.headers?.authorization;
    if (typeof header === 'string' && header.startsWith('Bearer ')) {
      return header.slice(7).trim();
    }
    return null;
  }

  async handleConnection(client: AuthedSocket) {
    try {
      const token = this.extractToken(client);
      if (!token) {
        client.disconnect(true);
        return;
      }

      const payload = await this.jwtService.verifyAsync<{ sub: string }>(token);
      const user = await this.usersService.findById(payload.sub);
      if (!user || !user.is_active) {
        client.disconnect(true);
        return;
      }

      const ctx: ChatUserContext = {
        id: user.id,
        role: user.role as UserRole,
        full_name: user.full_name,
      };
      client.data.user = ctx;
      await client.join(`user:${user.id}`);

      let sockets = this.onlineSockets.get(user.id);
      const wasOffline = !sockets || sockets.size === 0;
      if (!sockets) {
        sockets = new Set();
        this.onlineSockets.set(user.id, sockets);
      }
      sockets.add(client.id);

      if (wasOffline) {
        this.server.emit('presence:update', {
          user_id: user.id,
          is_online: true,
        });
      }
    } catch (error) {
      this.logger.debug(
        `Chat socket auth failed: ${error instanceof Error ? error.message : 'unknown'}`,
      );
      client.disconnect(true);
    }
  }

  handleDisconnect(client: AuthedSocket) {
    const user = client.data.user;
    if (!user) return;
    const sockets = this.onlineSockets.get(user.id);
    if (!sockets) return;
    sockets.delete(client.id);
    if (sockets.size === 0) {
      this.onlineSockets.delete(user.id);
      this.server.emit('presence:update', {
        user_id: user.id,
        is_online: false,
      });
    }
  }

  emitMessage(
    senderId: string,
    peerId: string,
    payload: {
      conversation_id: string;
      peer_id: string;
      message: unknown;
    },
  ) {
    this.server.to(`user:${peerId}`).emit('chat:message', payload);
    this.server.to(`user:${senderId}`).emit('chat:message', payload);
  }

  emitReadReceipt(
    readerId: string,
    peerId: string,
    payload: {
      conversation_id: string | null;
      reader_id: string;
      peer_id: string;
      read_at: Date | null;
    },
  ) {
    if (!payload.conversation_id) return;
    this.server.to(`user:${peerId}`).emit('chat:read_receipt', payload);
    this.server.to(`user:${readerId}`).emit('chat:read_receipt', payload);
  }

  emitBroadcastEvent(
    userIds: string[],
    event: 'broadcast:new' | 'broadcast:updated',
    payload: unknown,
  ) {
    for (const uid of userIds) {
      this.server.to(`user:${uid}`).emit(event, payload);
    }
  }

  emitAccountLocked(userId: string, message: string) {
    this.server.to(`user:${userId}`).emit('account:locked', { message });
  }

  @SubscribeMessage('chat:send')
  async handleSend(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody()
    body: SendChatMessageDto & { peer_id: string },
  ) {
    const user = client.data.user;
    if (!user || !body?.peer_id) return { ok: false };

    const result = await this.chatService.sendMessage(
      user,
      body.peer_id,
      body,
    );
    this.emitMessage(user.id, body.peer_id, result);
    return { ok: true, data: result };
  }

  @SubscribeMessage('chat:read')
  async handleRead(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { peer_id: string },
  ) {
    const user = client.data.user;
    if (!user || !body?.peer_id) return { ok: false };

    const res = await this.chatService.markRead(user, body.peer_id);
    this.emitReadReceipt(user.id, body.peer_id, {
      conversation_id: res.conversation_id,
      reader_id: user.id,
      peer_id: body.peer_id,
      read_at: res.read_at,
    });
    return { ok: true };
  }

  @SubscribeMessage('chat:typing')
  handleTyping(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { peer_id: string; is_typing: boolean },
  ) {
    const user = client.data.user;
    if (!user || !body?.peer_id) return;

    this.server.to(`user:${body.peer_id}`).emit('chat:typing', {
      from_user_id: user.id,
      is_typing: Boolean(body.is_typing),
    });
  }
}
