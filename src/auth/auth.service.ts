import { ConflictException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { FIXFLOW_STORE } from '../storage/fixflow-store.token.js';
import type { FixFlowStore } from '../storage/storage.interface.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @Inject(FIXFLOW_STORE) private readonly store: FixFlowStore,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    return this.store.runExclusive(async () => {
      const normalizedEmail = dto.email.trim().toLowerCase();
      const existingUser = this.store.users.find((user) => user.email === normalizedEmail);
      if (existingUser) {
        throw new ConflictException('Email is already registered');
      }

      const passwordHash = await bcrypt.hash(dto.password, 10);
      const user = {
        id: this.store.nextUserId++,
        fullName: dto.fullName.trim(),
        email: normalizedEmail,
        passwordHash,
        role: 'REQUESTER' as const,
        supportedCategoryIds: [] as number[],
      };

      this.store.users.push(user);

      return {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      };
    });
  }

  async login(dto: LoginDto) {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const user = this.store.users.find((item) => item.email === normalizedEmail);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      role: user.role,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    };
  }
}
