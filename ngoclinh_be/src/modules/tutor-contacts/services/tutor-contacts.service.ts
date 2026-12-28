import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../../../common/enums/user-role.enum';
import { TutorIntroPage } from '../../tutor-intro/entities/tutor-intro-page.entity';
import { User } from '../../users/entities/user.entity';
import {
  CreateTutorContactDto,
  TutorContactQueryDto,
  UpdateTutorContactDto,
} from '../dto/tutor-contact.dto';
import { TutorContact } from '../entities/tutor-contact.entity';

@Injectable()
export class TutorContactsService {
  constructor(
    @InjectRepository(TutorContact)
    private readonly contactRepo: Repository<TutorContact>,
    @InjectRepository(TutorIntroPage)
    private readonly introRepo: Repository<TutorIntroPage>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  private async resolveTutorUserId(slug?: string): Promise<string | null> {
    if (slug?.trim()) {
      const page = await this.introRepo.findOne({
        where: { slug: slug.trim().toLowerCase(), is_published: true },
        select: ['user_id'],
      });
      if (page?.user_id) return page.user_id;
    }

    const published = await this.introRepo.findOne({
      where: { is_published: true },
      order: { updated_at: 'DESC' },
      select: ['user_id'],
    });
    if (published?.user_id) return published.user_id;

    const firstTutor = await this.userRepo.findOne({
      where: { role: UserRole.TUTOR, is_active: true },
      order: { created_at: 'ASC' },
      select: ['id'],
    });
    return firstTutor?.id ?? null;
  }

  async submitPublic(dto: CreateTutorContactDto) {
    const tutorUserId = await this.resolveTutorUserId(dto.slug);
    const entity = this.contactRepo.create({
      tutor_user_id: tutorUserId,
      slug: dto.slug?.trim() || null,
      sender_name: dto.sender_name.trim(),
      contact_info: dto.contact_info.trim(),
      subject: dto.subject?.trim() || '',
      target: dto.target?.trim() || '',
      note: dto.note?.trim() || '',
      status: 'NEW',
      tutor_note: '',
    });
    const saved = await this.contactRepo.save(entity);
    return {
      id: saved.id,
      created_at: saved.created_at,
    };
  }

  async listMine(tutorUserId: string, query: TutorContactQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 15;

    const qb = this.contactRepo
      .createQueryBuilder('c')
      .where('c.tutor_user_id = :tutorUserId', { tutorUserId });

    if (query.status) {
      qb.andWhere('c.status = :status', { status: query.status });
    }
    if (query.search?.trim()) {
      const q = `%${query.search.trim()}%`;
      qb.andWhere(
        '(c.sender_name ILIKE :q OR c.contact_info ILIKE :q OR c.subject ILIKE :q)',
        { q },
      );
    }

    qb.orderBy('c.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    const newCount = await this.contactRepo.count({
      where: { tutor_user_id: tutorUserId, status: 'NEW' },
    });

    return {
      items,
      total,
      page,
      limit,
      total_pages: Math.max(1, Math.ceil(total / limit)),
      new_count: newCount,
    };
  }

  async updateMine(
    tutorUserId: string,
    id: string,
    dto: UpdateTutorContactDto,
  ) {
    const contact = await this.contactRepo.findOne({
      where: { id, tutor_user_id: tutorUserId },
    });
    if (!contact) {
      throw new NotFoundException('Không tìm thấy liên hệ.');
    }
    contact.status = dto.status;
    if (typeof dto.tutor_note === 'string') {
      contact.tutor_note = dto.tutor_note.trim();
    }
    return this.contactRepo.save(contact);
  }

  async deleteMine(tutorUserId: string, id: string) {
    const contact = await this.contactRepo.findOne({
      where: { id, tutor_user_id: tutorUserId },
    });
    if (!contact) {
      throw new NotFoundException('Không tìm thấy liên hệ.');
    }
    await this.contactRepo.remove(contact);
    return { deleted: true, id };
  }
}
