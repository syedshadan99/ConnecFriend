import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import type { FixFlowRequest } from './request.types.js';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<FixFlowRequest>();
    console.log(`INTERCEPTOR before requestId=${request.requestId ?? 'none'}`);

    return next.handle().pipe(
      map((data) => {
        console.log(`INTERCEPTOR after success requestId=${request.requestId ?? 'none'}`);
        if (
          data &&
          typeof data === 'object' &&
          'success' in data &&
          'data' in data
        ) {
          return data;
        }

        return {
          success: true,
          data,
          requestId: request.requestId,
        };
      }),
    );
  }
}
