import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { UserRole } from '../../../common/enums/user-role.enum';
import { StorageService } from '../../../infrastructures/storage/storage.service';
import { User } from '../../users/entities/user.entity';
import {
  RESERVED_SLUGS,
  SLUG_REGEX,
} from '../constants/tutor-intro.constant';
import { SaveTutorIntroDto } from '../dto/tutor-intro.dto';
import { TutorIntroPage } from '../entities/tutor-intro-page.entity';

@Injectable()
export class TutorIntroService {
  constructor(
    @InjectRepository(TutorIntroPage)
    private readonly introRepo: Repository<TutorIntroPage>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly storage: StorageService,
  ) {}

  normalizeSlug(raw: string): string {
    return raw
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
  }

  private assertValidSlug(slug: string): void {
    if (!slug || slug.length < 3 || slug.length > 80 || !SLUG_REGEX.test(slug)) {
      throw new BadRequestException(
        'Đường dẫn chỉ được chứa chữ thường, số và dấu gạch ngang (tối thiểu 3 ký tự).',
      );
    }
    if (RESERVED_SLUGS.has(slug)) {
      throw new BadRequestException(
        'Đường dẫn này trùng với từ khóa hệ thống, vui lòng chọn tên khác.',
      );
    }
  }

  private buildSuggestedSlug(user: User): string {
    const base =
      this.normalizeSlug(user.username || user.full_name || '') ||
      `tutor-${user.id.slice(0, 6)}`;
    if (base.length < 3 || RESERVED_SLUGS.has(base)) {
      return `tutor-${user.id.slice(0, 6)}`;
    }
    return base;
  }

  private collectImageKeys(value: unknown, prefix: string, out = new Set<string>()): Set<string> {
    if (typeof value === 'string') {
      if (value.startsWith(prefix) && !value.slice(prefix.length).includes('/')) {
        out.add(value);
      }
      return out;
    }
    if (Array.isArray(value)) {
      for (const item of value) this.collectImageKeys(item, prefix, out);
      return out;
    }
    if (value && typeof value === 'object') {
      for (const v of Object.values(value)) this.collectImageKeys(v, prefix, out);
    }
    return out;
  }

  private toAdminResponse(user: User, page: TutorIntroPage | null) {
    return {
      id: page?.id ?? null,
      slug: page?.slug ?? this.buildSuggestedSlug(user),
      is_published: page?.is_published ?? false,
      landing_config: page?.landing_config ?? {},
      view_count: page?.view_count ?? 0,
      row_version: page?.row_version ?? 0,
      updated_at: page?.updated_at ?? null,
      tutor: {
        full_name: user.full_name,
        avatar_url: user.avatar_url,
        phone: user.phone,
        contact_email: user.contact_email,
      },
    };
  }

  private toPublicResponse(user: User, page: TutorIntroPage) {
    return {
      slug: page.slug,
      landing_config: page.landing_config ?? {},
      tutor: {
        full_name: user.full_name,
        avatar_url: user.avatar_url,
        phone: user.phone,
        contact_email: user.contact_email,
      },
      updated_at: page.updated_at,
    };
  }

  async getMine(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Không tìm thấy tài khoản.');
    const page = await this.introRepo.findOne({ where: { user_id: userId } });
    return this.toAdminResponse(user, page);
  }

  async checkSlug(userId: string, rawSlug: string) {
    const slug = this.normalizeSlug(rawSlug || '');
    if (!slug || slug.length < 3 || !SLUG_REGEX.test(slug)) {
      return {
        slug,
        available: false,
        reason: 'Đường dẫn tối thiểu 3 ký tự (chữ thường, số, dấu -).',
      };
    }
    if (RESERVED_SLUGS.has(slug)) {
      return {
        slug,
        available: false,
        reason: 'Đường dẫn này trùng với từ khóa hệ thống.',
      };
    }
    const taken = await this.introRepo.findOne({
      where: { slug, user_id: Not(userId) },
      select: ['id'],
    });
    return {
      slug,
      available: !taken,
      reason: taken ? 'Đường dẫn này đã có gia sư khác sử dụng.' : undefined,
    };
  }

  async saveMine(userId: string, dto: SaveTutorIntroDto) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Không tìm thấy tài khoản.');

    const slug = this.normalizeSlug(dto.slug);
    this.assertValidSlug(slug);

    const taken = await this.introRepo.findOne({
      where: { slug, user_id: Not(userId) },
      select: ['id'],
    });
    if (taken) {
      throw new ConflictException('Đường dẫn này đã có gia sư khác sử dụng.');
    }

    const existing = await this.introRepo.findOne({
      where: { user_id: userId },
    });

    if (
      existing &&
      typeof dto.row_version === 'number' &&
      dto.row_version > 0 &&
      dto.row_version !== existing.row_version
    ) {
      throw new ConflictException(
        'Trang giới thiệu đã được cập nhật ở phiên khác, vui lòng tải lại.',
      );
    }

    const prefix = `ngoclinh/images/${userId}/`;
    const oldKeys = this.collectImageKeys(existing?.landing_config ?? {}, prefix);
    const nextKeys = this.collectImageKeys(dto.landing_config ?? {}, prefix);
    const obsoleteKeys = [...oldKeys].filter((k) => !nextKeys.has(k));

    const entity = existing ?? this.introRepo.create({ user_id: userId });
    entity.slug = slug;
    entity.is_published = dto.is_published;
    entity.landing_config = dto.landing_config ?? {};

    const saved = await this.introRepo.save(entity);

    for (const key of obsoleteKeys) {
      void this.storage.deleteImage(key).catch(() => undefined);
    }

    return this.toAdminResponse(user, saved);
  }

  async getPublicBySlug(rawSlug: string) {
    const slug = this.normalizeSlug(rawSlug);
    if (!slug) throw new NotFoundException('Không tìm thấy trang gia sư.');

    const page = await this.introRepo.findOne({
      where: { slug, is_published: true },
    });
    if (!page) throw new NotFoundException('Không tìm thấy trang gia sư.');

    const user = await this.userRepo.findOne({
      where: {
        id: page.user_id,
        is_active: true,
        role: UserRole.TUTOR,
      },
    });
    if (!user) throw new NotFoundException('Không tìm thấy trang gia sư.');

    void this.introRepo
      .increment({ id: page.id }, 'view_count', 1)
      .catch(() => undefined);

    return this.toPublicResponse(user, page);
  }

  async getDefaultPublic() {
    const pages = await this.introRepo.find({
      where: { is_published: true },
      order: { updated_at: 'DESC' },
      take: 10,
    });
    if (pages.length === 0) return null;

    for (const page of pages) {
      const user = await this.userRepo.findOne({
        where: {
          id: page.user_id,
          is_active: true,
          role: UserRole.TUTOR,
        },
      });
      if (user) {
        return this.toPublicResponse(user, page);
      }
    }
    return null;
  }
}
