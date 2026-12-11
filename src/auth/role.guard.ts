import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { FixFlowRequest } from '../common/request.types.js';
import type { UserRole } from '../storage/storage.interface.js';
import { ROLES_KEY } from './roles.decorator.js';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<FixFlowRequest>();
    console.log(
      `ROLE_GUARD role=${request.user?.role ?? 'unknown'} requestId=${request.requestId ?? 'none'}`,
    );

    if (!request.user || !requiredRoles.includes(request.user.role)) {
      console.log(`ROLE_GUARD rejected requestId=${request.requestId ?? 'none'}`);
      throw new ForbiddenException('You do not have permission for this operation');
    }

    return true;
  }
}
