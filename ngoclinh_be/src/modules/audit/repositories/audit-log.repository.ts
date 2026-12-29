import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { AuditQueryDto } from '../dto/request/audit-query.dto';
import { AuditLog } from '../entities/audit-log.entity';

@Injectable()
export class AuditLogRepository {
  constructor(
    @InjectRepository(AuditLog) private readonly repo: Repository<AuditLog>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<AuditLog> {
    return manager ? manager.getRepository(AuditLog) : this.repo;
  }

  async createAndSave(
    data: Partial<AuditLog>,
    manager?: EntityManager,
  ): Promise<AuditLog> {
    const repository = this.getRepo(manager);
    return repository.save(repository.create(data));
  }

  findById(id: string): Promise<AuditLog | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findList(query: AuditQueryDto): Promise<[AuditLog[], number]> {
    const qb = this.repo.createQueryBuilder('a');

    if (query.q?.trim()) {
      const q = `%${query.q.trim().replace(/[!%_]/g, '!$&')}%`;
      qb.andWhere(
        "(a.summary ILIKE :q ESCAPE '!' OR COALESCE(a.actor_name, '') ILIKE :q ESCAPE '!' OR COALESCE(a.entity_id, '') ILIKE :q ESCAPE '!')",
        { q },
      );
    }
    if (query.module) {
      qb.andWhere('a.module = :module', { module: query.module });
    }
    if (query.action) {
      qb.andWhere('a.action = :action', { action: query.action });
    }
    if (query.actor_id) {
      qb.andWhere('a.actor_id = :actorId', { actorId: query.actor_id });
    }
    if (query.entity_type) {
      qb.andWhere('a.entity_type = :entityType', {
        entityType: query.entity_type,
      });
    }
    if (query.from) {
      qb.andWhere('a.created_at >= :from', {
        from: `${query.from}T00:00:00+07:00`,
      });
    }
    if (query.to) {
      qb.andWhere('a.created_at <= :to', {
        to: `${query.to}T23:59:59.999+07:00`,
      });
    }

    const total = await qb.getCount();
    const items = await qb
      .orderBy('a.created_at', 'DESC')
      .addOrderBy('a.id', 'DESC')
      .offset(query.skip)
      .limit(query.page_size)
      .getMany();

    return [items, total];
  }
}
