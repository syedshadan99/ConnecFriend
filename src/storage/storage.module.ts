import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryEntity, FeedbackEntity, RequestEntity, StatusHistoryEntity, UserEntity } from './entities.js';
import { FIXFLOW_STORE } from './fixflow-store.token.js';
import { DatabaseStore } from './database-store.js';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const password = config.get<string>('DB_PASSWORD');
        if (!password) throw new Error('DB_PASSWORD must be set in .env');

        return {
          type: 'postgres' as const,
          host: config.get<string>('DB_HOST', 'localhost'),
          port: Number(config.get<string>('DB_PORT', '5432')),
          username: config.get<string>('DB_USER', 'postgres'),
          password,
          database: config.get<string>('DB_NAME', 'fixflow'),
          entities: [UserEntity, CategoryEntity, RequestEntity, StatusHistoryEntity, FeedbackEntity],
          synchronize: true,
        };
      },
    }),
  ],
  providers: [
    {
      provide: FIXFLOW_STORE,
      useClass: DatabaseStore,
    },
  ],
  exports: [FIXFLOW_STORE],
})
export class StorageModule {}
