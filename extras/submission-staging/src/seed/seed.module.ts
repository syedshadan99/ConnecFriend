import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module.js';
import { SeedService } from './seed.service.js';

@Module({
  imports: [StorageModule],
  providers: [SeedService],
})
export class SeedModule {}
