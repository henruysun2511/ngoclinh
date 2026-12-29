import { Injectable } from '@nestjs/common';
import { TutorIntroService } from '../../tutor-intro/services/tutor-intro.service';
import { UsersService } from '../../users/services/users.service';
import {
  CreateTutorContactDto,
  TutorContactQueryDto,
  UpdateTutorContactDto,
} from '../dto/tutor-contact.dto';
import { TutorContactNotFoundException } from '../exceptions/tutor-contact.exception';
import { TutorContactRepository } from '../repositories/tutor-contact.repository';

@Injectable()
export class TutorContactsService {
  constructor(
    private readonly contactRepo: TutorContactRepository,
    private readonly tutorIntroService: TutorIntroService,
    private readonly usersService: UsersService,
  ) {}

  private async resolveTutorUserId(slug?: string): Promise<string | null> {
    const fromIntro = await this.tutorIntroService.resolvePublishedUserId(slug);
    if (fromIntro) return fromIntro;
    return this.usersService.findFirstActiveTutorId();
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
    const { items, total, newCount } =
      await this.contactRepo.findListForTutor(tutorUserId, query);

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
    const contact = await this.contactRepo.findOneForTutor(id, tutorUserId);
    if (!contact) throw new TutorContactNotFoundException();
    contact.status = dto.status;
    if (typeof dto.tutor_note === 'string') {
      contact.tutor_note = dto.tutor_note.trim();
    }
    return this.contactRepo.save(contact);
  }

  async deleteMine(tutorUserId: string, id: string) {
    const contact = await this.contactRepo.findOneForTutor(id, tutorUserId);
    if (!contact) throw new TutorContactNotFoundException();
    await this.contactRepo.remove(contact);
    return { deleted: true, id };
  }
}
