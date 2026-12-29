import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../../../common/enums/user-role.enum';
import { PaginatedResponse } from '../../../common/response/paginated-response';
import { ChatGateway } from '../../chat/gateways/chat.gateway';
import { User } from '../entities/user.entity';
import {
  UserRepository,
  ProfileChanges,
} from '../repositories/user.repository';
import { UserMapper } from '../mapper/user.mapper';
import {
  AuditAction,
  AuditModuleName,
} from '../../audit/constants/audit.constant';
import { AuditService } from '../../audit/services/audit.service';
import { UpdateProfileDto } from '../dto/request/update-profile.dto';
import { ProfileDto } from '../dto/response/profile.dto';
import { UserQueryDto } from '../dto/request/user-query.dto';
import { UserAdminDto, UserListDto } from '../dto/response/user-admin.dto';
import { CreateUserDto } from '../dto/request/create-user.dto';
import { UpdateUserCredentialsDto } from '../dto/request/update-user-credentials.dto';
import { UpdateUserRoleDto } from '../dto/request/update-user-role.dto';
import { UpdateUserStatusDto } from '../dto/request/update-user-status.dto';
import {
  AdminAccessDeniedException,
  EmptyProfileUpdateException,
  LastActiveAdminException,
  ProfileVersionConflictException,
  UserEmailAlreadyExistsException,
  UserNotFoundException,
  UserUsernameAlreadyExistsException,
  UserVersionConflictException,
} from '../exceptions/user.exception';
import { PASSWORD_HASH_ROUNDS } from '../../auth/constants/auth.constant';
import {
  AccountLockedException,
  InvalidSessionException,
  PasswordConfirmationException,
} from '../../auth/exceptions/auth.exception';

@Injectable()
export class UsersService {
  constructor(
    private readonly users: UserRepository,
    private readonly mapper: UserMapper,
    private readonly dataSource: DataSource,
    private readonly auditService: AuditService,
    @Inject(forwardRef(() => ChatGateway))
    private readonly chatGateway: ChatGateway,
  ) {}

  async profile(id: string): Promise<ProfileDto> {
    const user = await this.users.findById(id);
    if (!user) throw new InvalidSessionException();
    if (!user.is_active) throw new AccountLockedException();
    return this.mapper.toProfile(user);
  }

  async updateProfile(id: string, dto: UpdateProfileDto): Promise<ProfileDto> {
    const changes: ProfileChanges = {};
    if (dto.full_name !== undefined) changes.full_name = dto.full_name;
    if (dto.phone !== undefined) changes.phone = dto.phone;
    if (dto.contact_email !== undefined)
      changes.contact_email = dto.contact_email;
    if (dto.avatar_url !== undefined) changes.avatar_url = dto.avatar_url;
    if (dto.avatar_key !== undefined) changes.avatar_key = dto.avatar_key;
    if (!Object.keys(changes).length) throw new EmptyProfileUpdateException();

    // A single conditional UPDATE atomically checks and increments row_version.
    const updated = await this.users.updateProfile(
      id,
      dto.row_version,
      changes,
    );
    if (!updated) throw new ProfileVersionConflictException();
    return this.mapper.toProfile(updated);
  }

  async findAll(query: UserQueryDto): Promise<UserListDto> {
    const [users, total] = await this.users.findListForAdmin(query);
    return PaginatedResponse.of(
      users.map((user) => this.mapper.toAdminResponse(user)),
      total,
      query.page,
      query.page_size,
    );
  }

  async findOne(id: string): Promise<UserAdminDto> {
    const user = await this.users.findById(id);
    if (!user) throw new UserNotFoundException();
    return this.mapper.toAdminResponse(user);
  }

  private async requireAdmin(
    actorId: string,
    manager: EntityManager,
  ): Promise<void> {
    const actor = await this.users.findForUpdate(actorId, manager);
    if (!actor?.is_active || actor.role !== UserRole.ADMIN)
      throw new AdminAccessDeniedException();
  }

  async create(actorId: string, dto: CreateUserDto): Promise<UserAdminDto> {
    if (dto.password !== dto.confirm_password)
      throw new PasswordConfirmationException();
    const hash = await bcrypt.hash(dto.password, PASSWORD_HASH_ROUNDS);
    return this.dataSource.transaction('READ COMMITTED', async (manager) => {
      await this.users.lockAdministration(manager);
      await this.requireAdmin(actorId, manager);
      if (await this.users.findByEmail(dto.login_email, manager))
        throw new UserEmailAlreadyExistsException();
      if (
        dto.username &&
        (await this.users.findByUsername(dto.username, manager))
      )
        throw new UserUsernameAlreadyExistsException();
      const user = this.users.create(
        {
          login_email: dto.login_email,
          username: dto.username ?? null,
          full_name: dto.full_name,
          password_hash: hash,
          role: dto.role,
          is_active: true,
          phone: null,
          contact_email: null,
          avatar_key: null,
        },
        manager,
      );
      const savedUser = await this.users.save(user, manager);
      await this.auditService.record(
        {
          actor_id: actorId,
          module: AuditModuleName.USERS,
          action: AuditAction.CREATE,
          entity_type: 'user',
          entity_id: savedUser.id,
          summary: `Tạo tài khoản ${savedUser.full_name} (${savedUser.role})`,
          after_data: {
            full_name: savedUser.full_name,
            username: savedUser.username,
            role: savedUser.role,
            is_active: savedUser.is_active,
          },
        },
        manager,
      );
      return this.mapper.toAdminResponse(savedUser);
    });
  }

  async updateCredentials(
    actorId: string,
    id: string,
    dto: UpdateUserCredentialsDto,
  ): Promise<UserAdminDto> {
    return this.dataSource.transaction('READ COMMITTED', async (manager) => {
      await this.users.lockAdministration(manager);
      await this.requireAdmin(actorId, manager);
      const target = await this.users.findForUpdate(id, manager);
      if (!target) throw new UserNotFoundException();
      if (target.row_version !== dto.row_version)
        throw new UserVersionConflictException();

      const nextEmail =
        dto.login_email !== undefined ? dto.login_email : target.login_email;
      const nextUsername =
        dto.username !== undefined ? dto.username : target.username;

      if (
        nextEmail === target.login_email &&
        nextUsername === target.username
      ) {
        return this.mapper.toAdminResponse(target);
      }

      if (nextEmail !== target.login_email) {
        const existingEmail = await this.users.findByEmail(nextEmail, manager);
        if (existingEmail && existingEmail.id !== id) {
          throw new UserEmailAlreadyExistsException();
        }
      }

      if (nextUsername && nextUsername !== target.username) {
        const existingUsername = await this.users.findByUsername(
          nextUsername,
          manager,
        );
        if (existingUsername && existingUsername.id !== id) {
          throw new UserUsernameAlreadyExistsException();
        }
      }

      const beforeData = {
        login_email: target.login_email,
        username: target.username,
      };
      target.login_email = nextEmail;
      target.username = nextUsername;
      const updated = await this.users.save(target, manager);
      await this.users.revokeCredentials(id, manager);

      await this.auditService.record(
        {
          actor_id: actorId,
          module: AuditModuleName.USERS,
          action: AuditAction.UPDATE,
          entity_type: 'user',
          entity_id: updated.id,
          summary: `Cập nhật email/username tài khoản ${updated.full_name}`,
          before_data: beforeData,
          after_data: {
            login_email: updated.login_email,
            username: updated.username,
          },
        },
        manager,
      );

      return this.mapper.toAdminResponse(updated);
    });
  }

  changeRole(
    actorId: string,
    id: string,
    dto: UpdateUserRoleDto,
  ): Promise<UserAdminDto> {
    return this.changeAccess(actorId, id, dto.row_version, { role: dto.role });
  }

  changeStatus(
    actorId: string,
    id: string,
    dto: UpdateUserStatusDto,
  ): Promise<UserAdminDto> {
    return this.changeAccess(actorId, id, dto.row_version, {
      is_active: dto.is_active,
    });
  }

  private async changeAccess(
    actorId: string,
    id: string,
    version: number,
    changes: Partial<Pick<User, 'role' | 'is_active'>>,
  ): Promise<UserAdminDto> {
    const result = await this.dataSource.transaction(
      'READ COMMITTED',
      async (manager) => {
        // Serialize admin mutations before locking users: concurrent demotions cannot both remove the last admin.
        await this.users.lockAdministration(manager);
        await this.requireAdmin(actorId, manager);
        const target = await this.users.findForUpdate(id, manager);
        if (!target) throw new UserNotFoundException();
        if (target.row_version !== version)
          throw new UserVersionConflictException();
        const nextRole = changes.role ?? target.role;
        const nextActive = changes.is_active ?? target.is_active;
        if (target.role === nextRole && target.is_active === nextActive)
          return this.mapper.toAdminResponse(target);
        if (
          target.role === UserRole.ADMIN &&
          target.is_active &&
          (nextRole !== UserRole.ADMIN || !nextActive)
        ) {
          if ((await this.users.countActiveAdmins(manager)) <= 1)
            throw new LastActiveAdminException();
        }
        const updated = await this.users.updateAccess(
          id,
          version,
          changes,
          manager,
        );
        if (!updated) throw new UserVersionConflictException();
        await this.users.revokeCredentials(id, manager);
        await this.auditService.record(
          {
            actor_id: actorId,
            module: AuditModuleName.USERS,
            action: AuditAction.STATUS_CHANGE,
            entity_type: 'user',
            entity_id: updated.id,
            summary: `Cập nhật quyền/trạng thái tài khoản ${updated.full_name}`,
            before_data: {
              role: target.role,
              is_active: target.is_active,
            },
            after_data: {
              role: updated.role,
              is_active: updated.is_active,
            },
          },
          manager,
        );
        return this.mapper.toAdminResponse(updated);
      },
    );

    if (changes.is_active === false && !result.is_active) {
      this.chatGateway.emitAccountLocked(
        result.id,
        'Tài khoản của bạn đã bị khóa bởi quản trị viên. Vui lòng liên hệ Ban quản trị để được hỗ trợ.',
      );
    }

    return result;
  }

  async listActiveTutorIds(): Promise<string[]> {
    const rows = await this.dataSource.getRepository(User).find({
      where: { is_active: true, role: UserRole.TUTOR },
      select: ['id'],
    });
    return rows.map((r) => r.id);
  }

  findById(id: string): Promise<User | null> {
    return this.users.findById(id);
  }

  findForLogin(loginEmail: string): Promise<User | null> {
    return this.users.findForLogin(loginEmail);
  }

  findForUpdate(id: string, manager: EntityManager): Promise<User | null> {
    return this.users.findForUpdate(id, manager);
  }

  findActiveByEmail(email: string): Promise<User | null> {
    return this.users.findActiveByEmail(email);
  }

  updatePassword(
    userId: string,
    passwordHash: string,
    manager: EntityManager,
  ): Promise<void> {
    return this.users.updatePassword(userId, passwordHash, manager);
  }

  findActorSummary(
    id: string,
    manager?: EntityManager,
  ): Promise<Pick<User, 'id' | 'full_name' | 'role'> | null> {
    const repo = manager
      ? manager.getRepository(User)
      : this.dataSource.getRepository(User);
    return repo.findOne({
      where: { id },
      select: ['id', 'full_name', 'role'],
    });
  }

  listActorSummaries(): Promise<
    Pick<User, 'id' | 'full_name' | 'username' | 'role'>[]
  > {
    return this.dataSource.getRepository(User).find({
      select: ['id', 'full_name', 'username', 'role'],
      order: { full_name: 'ASC' },
    });
  }

  async findFirstActiveTutorId(): Promise<string | null> {
    const tutor = await this.dataSource.getRepository(User).findOne({
      where: { role: UserRole.TUTOR, is_active: true },
      order: { created_at: 'ASC' },
      select: ['id'],
    });
    return tutor?.id ?? null;
  }

  listActiveTutors(): Promise<User[]> {
    return this.dataSource.getRepository(User).find({
      where: { role: UserRole.TUTOR, is_active: true },
      order: { full_name: 'ASC' },
    });
  }

  findActiveByIds(ids: string[]): Promise<User[]> {
    if (!ids.length) return Promise.resolve([]);
    return this.dataSource
      .getRepository(User)
      .createQueryBuilder('u')
      .where('u.id IN (:...ids)', { ids })
      .andWhere('u.is_active = true')
      .getMany();
  }

  findByIds(ids: string[]): Promise<User[]> {
    if (!ids.length) return Promise.resolve([]);
    return this.dataSource
      .getRepository(User)
      .createQueryBuilder('u')
      .where('u.id IN (:...ids)', { ids })
      .getMany();
  }

  listActiveByRole(role: UserRole): Promise<User[]> {
    return this.dataSource.getRepository(User).find({
      where: { role, is_active: true },
      order: { full_name: 'ASC' },
    });
  }
}
