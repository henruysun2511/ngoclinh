import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';

export class SelfChatException extends AppError {
  constructor() {
    super({
      code: 'CHAT_SELF_FORBIDDEN',
      message: 'Không thể nhắn tin cho chính mình',
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class ChatPeerNotFoundException extends AppError {
  constructor() {
    super({
      code: 'CHAT_PEER_NOT_FOUND',
      message: 'Không tìm thấy người nhận',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

export class ChatRoleForbiddenException extends AppError {
  constructor() {
    super({
      code: 'CHAT_ROLE_FORBIDDEN',
      message: 'Chỉ hỗ trợ trò chuyện 1:1 giữa Gia sư và Quản trị viên',
      statusCode: HttpStatus.FORBIDDEN,
    });
  }
}

export class ChatConversationCreateException extends AppError {
  constructor() {
    super({
      code: 'CHAT_CONVERSATION_CREATE_FAILED',
      message: 'Không thể khởi tạo cuộc trò chuyện',
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class EmptyChatMessageException extends AppError {
  constructor() {
    super({
      code: 'CHAT_EMPTY_MESSAGE',
      message: 'Vui lòng nhập nội dung hoặc đính kèm tệp',
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}
