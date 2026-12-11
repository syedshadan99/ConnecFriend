import { ArgumentMetadata, Injectable, ValidationPipe } from '@nestjs/common';

@Injectable()
export class LifecycleValidationPipe extends ValidationPipe {
  constructor() {
    super({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    });
  }

  override async transform(value: unknown, metadata: ArgumentMetadata): Promise<unknown> {
    console.log(`PIPE validation started type=${metadata.type}`);
    try {
      const transformed = await super.transform(value, metadata);
      console.log(`PIPE validation passed type=${metadata.type}`);
      return transformed;
    } catch (error) {
      console.log(`PIPE validation rejected type=${metadata.type}`);
      throw error;
    }
  }
}
