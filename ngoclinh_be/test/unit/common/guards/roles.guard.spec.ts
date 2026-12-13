import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { Public } from '@/common/decorators/public.decorator';
import { UserRole } from '@/common/enums/user-role.enum';

@Roles(UserRole.ADMIN)
class ProtectedController {
  admin() {}
  @Roles(UserRole.TUTOR)
  tutor() {}
  @Public()
  public() {}
}

const context = (handler: keyof ProtectedController, role?: UserRole) =>
  ({
    getHandler: () => ProtectedController.prototype[handler],
    getClass: () => ProtectedController,
    switchToHttp: () => ({
      getRequest: () => ({ user: role ? { role } : undefined }),
    }),
  }) as unknown as ExecutionContext;

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());
  it('allows the required class role', () =>
    expect(guard.canActivate(context('admin', UserRole.ADMIN))).toBe(true));
  it('rejects tutors from admin endpoints', () =>
    expect(() => guard.canActivate(context('admin', UserRole.TUTOR))).toThrow(
      'Bạn không có quyền thực hiện thao tác này',
    ));
  it('uses method role metadata before class metadata', () => {
    expect(guard.canActivate(context('tutor', UserRole.TUTOR))).toBe(true);
    expect(() => guard.canActivate(context('tutor', UserRole.ADMIN))).toThrow();
  });
  it('returns 401 when a protected role has no authenticated user', () => {
    try {
      guard.canActivate(context('admin'));
      throw new Error('Expected authentication error');
    } catch (error) {
      expect(error).toHaveProperty('status', 401);
    }
  });
  it('preserves explicitly public endpoints', () =>
    expect(guard.canActivate(context('public'))).toBe(true));
});
