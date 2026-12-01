import { Module } from '@nestjs/common';
import { FIXFLOW_STORE } from './fixflow-store.token.js';
import { InMemoryStore } from './in-memory-store.js';

@Module({
  providers: [
    {
      provide: FIXFLOW_STORE,
      useClass: InMemoryStore,
    },
  ],
  exports: [FIXFLOW_STORE],
})
export class StorageModule {}
