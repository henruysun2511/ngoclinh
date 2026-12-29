import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TutorContactQueryDto } from '../dto/tutor-contact.dto';
import { TutorContact } from '../entities/tutor-contact.entity';

@Injectable()
export class TutorContactRepository {
  constructor(
    @InjectRepository(TutorContact)
    private readonly repo: Repository<TutorContact>,
  ) {}

  create(data: Partial<TutorContact>): TutorContact {
    return this.repo.create(data);
  }

  save(entity: TutorContact): Promise<TutorContact> {
    return this.repo.save(entity);
  }

  remove(entity: TutorContact): Promise<TutorContact> {
    return this.repo.remove(entity);
  }

  findOneForTutor(id: string, tutorUserId: string): Promise<TutorContact | null> {
    return this.repo.findOne({ where: { id, tutor_user_id: tutorUserId } });
  }

  async findListForTutor(
    tutorUserId: string,
    query: TutorContactQueryDto,
  ): Promise<{ items: TutorContact[]; total: number; newCount: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 15;

    const qb = this.repo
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
    const newCount = await this.repo.count({
      where: { tutor_user_id: tutorUserId, status: 'NEW' },
    });

    return { items, total, newCount };
  }
}
