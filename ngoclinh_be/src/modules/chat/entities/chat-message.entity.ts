import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('chat_messages')
@Index('idx_chat_messages_conv_created', ['conversation_id', 'created_at'])
@Index('idx_chat_messages_unread', ['conversation_id', 'sender_id', 'read_at'])
export class ChatMessage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  conversation_id: string;

  @Column({ type: 'uuid' })
  sender_id: string;

  @Column({ type: 'text', default: '' })
  content: string;

  @Column({ type: 'text', nullable: true })
  attachment_url: string | null;

  @Column({ type: 'varchar', length: 512, nullable: true })
  attachment_key: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  attachment_name: string | null;

  @Column({ type: 'varchar', length: 128, nullable: true })
  attachment_mime: string | null;

  @Column({ type: 'integer', nullable: true })
  attachment_size: number | null;

  @Column({ type: 'timestamptz', nullable: true })
  read_at: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}
