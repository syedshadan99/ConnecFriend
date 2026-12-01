import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { NextFunction, Response } from 'express';
import type { FixFlowRequest } from './request.types.js';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(request: FixFlowRequest, response: Response, next: NextFunction): void {
    const requestId = randomUUID();
    request.requestId = requestId;
    response.setHeader('X-Request-Id', requestId);

    const startedAt = Date.now();
    response.on('finish', () => {
      const duration = Date.now() - startedAt;
      console.log(
        `HTTP requestId=${requestId} method=${request.method} path=${request.originalUrl} status=${response.statusCode} duration=${duration}ms`,
      );
    });

    next();
  }
}
