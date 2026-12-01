import type { Request } from 'express';
import type { UserRole } from '../storage/storage.interface.js';

export interface AuthenticatedPayload {
  sub: number;
  role: UserRole;
}

export interface FixFlowRequest extends Request {
  requestId?: string;
  user?: AuthenticatedPayload;
}
