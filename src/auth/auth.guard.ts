import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { FixFlowRequest } from '../common/request.types.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<FixFlowRequest>();
    console.log(`GUARD auth check requestId=${request.requestId ?? 'none'}`);
    const authorization = request.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      console.log(`GUARD rejected missing or invalid token requestId=${request.requestId ?? 'none'}`);
      throw new UnauthorizedException('Missing or invalid access token');
    }

    const token = authorization.slice('Bearer '.length);

    try {
      const payload = await this.jwtService.verifyAsync(token);
      request.user = payload;
      console.log(`GUARD authenticated requestId=${request.requestId ?? 'none'}`);
      return true;
    } catch {
      console.log(`GUARD rejected invalid or expired token requestId=${request.requestId ?? 'none'}`);
      throw new UnauthorizedException('Missing, invalid, or expired access token');
    }
  }
}
