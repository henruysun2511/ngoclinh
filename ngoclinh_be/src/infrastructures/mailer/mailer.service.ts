import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { AppConfig } from '../../config/app.config';
import { SendMailOptions } from './interfaces/send-mail-options.interface';

@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    this.initTransporter();
  }

  private initTransporter() {
    if (!AppConfig.MAIL_USER || !AppConfig.MAIL_PASS) {
      this.logger.warn(
        '[Mailer] Chưa cấu hình SMTP. Yêu cầu gửi email sẽ trả về thất bại.',
      );
      return;
    }

    try {
      this.transporter = nodemailer.createTransport({
        host: AppConfig.MAIL_HOST,
        port: AppConfig.MAIL_PORT,
        secure: AppConfig.MAIL_PORT === 465,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
        auth: {
          user: AppConfig.MAIL_USER,
          pass: AppConfig.MAIL_PASS,
        },
      });
      this.logger.log(
        `[Mailer] Đã cấu hình SMTP transporter: ${AppConfig.MAIL_HOST}:${AppConfig.MAIL_PORT}`,
      );
    } catch (err) {
      this.logger.error(`[Mailer] Lỗi khởi tạo SMTP Transporter: ${err}`);
    }
  }

  async send(options: SendMailOptions): Promise<boolean> {
    const recipients = Array.isArray(options.to)
      ? options.to.join(', ')
      : options.to;

    if (!this.transporter) {
      this.logger.warn('[Mailer] Bỏ qua gửi email vì SMTP chưa sẵn sàng.');
      return false;
    }

    try {
      const info = await this.transporter.sendMail({
        from: AppConfig.MAIL_FROM,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
        replyTo: options.replyTo,
        attachments: options.attachments,
      });

      this.logger.log(
        `[Mailer] Đã gửi email thành công: ${info.messageId} → [${recipients}]`,
      );
      return Array.isArray(info.accepted) && info.accepted.length > 0;
    } catch {
      this.logger.error(
        '[Mailer] Gửi email thất bại. Kiểm tra kết nối và cấu hình SMTP.',
      );
      return false;
    }
  }
}
