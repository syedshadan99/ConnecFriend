import { Inject, Injectable } from '@nestjs/common';
import { FIXFLOW_STORE } from '../storage/fixflow-store.token.js';
import type { FixFlowStore, UserRecord } from '../storage/storage.interface.js';

@Injectable()
export class UsersService {
  constructor(@Inject(FIXFLOW_STORE) private readonly store: FixFlowStore) {}

  findById(id: number): UserRecord | undefined {
    return this.store.users.find((user) => user.id === id);
  }

  findByEmail(email: string): UserRecord | undefined {
    return this.store.users.find((user) => user.email === email);
  }
}
