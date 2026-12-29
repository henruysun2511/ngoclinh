import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { TutorIntroPage } from '../entities/tutor-intro-page.entity';

@Injectable()
export class TutorIntroRepository {
  constructor(
    @InjectRepository(TutorIntroPage)
    private readonly repo: Repository<TutorIntroPage>,
  ) {}

  create(data: Partial<TutorIntroPage>): TutorIntroPage {
    return this.repo.create(data);
  }

  save(entity: TutorIntroPage): Promise<TutorIntroPage> {
    return this.repo.save(entity);
  }

  findByUserId(userId: string): Promise<TutorIntroPage | null> {
    return this.repo.findOne({ where: { user_id: userId } });
  }

  findSlugTaken(slug: string, excludeUserId: string): Promise<TutorIntroPage | null> {
    return this.repo.findOne({
      where: { slug, user_id: Not(excludeUserId) },
      select: ['id'],
    });
  }

  findPublishedBySlug(slug: string): Promise<TutorIntroPage | null> {
    return this.repo.findOne({ where: { slug, is_published: true } });
  }

  findLatestPublished(limit = 10): Promise<TutorIntroPage[]> {
    return this.repo.find({
      where: { is_published: true },
      order: { updated_at: 'DESC' },
      take: limit,
    });
  }

  incrementViewCount(id: string) {
    return this.repo.increment({ id }, 'view_count', 1);
  }
}
