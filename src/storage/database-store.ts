import { Injectable, OnModuleInit } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import type {
  CategoryRecord,
  FeedbackRecord,
  FixFlowStore,
  HistoryRecord,
  RequestRecord,
  UserRecord,
} from './storage.interface.js';
import {
  CategoryEntity,
  FeedbackEntity,
  RequestEntity,
  StatusHistoryEntity,
  UserEntity,
} from './entities.js';

@Injectable()
export class DatabaseStore implements FixFlowStore, OnModuleInit {
  users: UserRecord[] = [];
  categories: CategoryRecord[] = [];
  requests: RequestRecord[] = [];
  feedback: FeedbackRecord[] = [];

  nextUserId = 1;
  nextCategoryId = 1;
  nextRequestId = 1;
  nextHistoryId = 1;
  nextFeedbackId = 1;

  private lastWork: Promise<unknown> = Promise.resolve();

  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit(): Promise<void> {
    await this.load(this.dataSource.manager);
  }

  runExclusive<T>(work: () => T | Promise<T>): Promise<T> {
    const result = this.lastWork.then(() => this.runTransaction(work));
    this.lastWork = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  async reset(): Promise<void> {
    await this.dataSource.query(
      'TRUNCATE TABLE "feedback", "status_history", "service_requests", "categories", "users" RESTART IDENTITY CASCADE',
    );
    await this.load(this.dataSource.manager);
  }

  private async runTransaction<T>(work: () => T | Promise<T>): Promise<T> {
    try {
      return await this.dataSource.transaction(async (manager) => {
        await manager.query('SELECT id FROM "users" ORDER BY id FOR UPDATE');
        await this.load(manager);
        const result = await work();
        await this.save(manager);
        return result;
      });
    } catch (error) {
      await this.load(this.dataSource.manager);
      throw error;
    }
  }

  private async load(manager: EntityManager): Promise<void> {
    const [users, categories, requests, histories, feedback] = await Promise.all([
      manager.getRepository(UserEntity).find(),
      manager.getRepository(CategoryEntity).find(),
      manager.getRepository(RequestEntity).find(),
      manager.getRepository(StatusHistoryEntity).find(),
      manager.getRepository(FeedbackEntity).find(),
    ]);

    const historiesByRequest = new Map<number, HistoryRecord[]>();
    for (const history of histories) {
      const requestHistory = historiesByRequest.get(history.requestId) ?? [];
      requestHistory.push({
        id: history.id,
        oldStatus: history.oldStatus,
        newStatus: history.newStatus,
        actorId: history.actorId,
        timestamp: history.timestamp.toISOString(),
        note: history.note,
      });
      historiesByRequest.set(history.requestId, requestHistory);
    }

    this.users = users.map((user) => ({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role,
      supportedCategoryIds: user.supportedCategoryIds,
    }));
    this.categories = categories.map((category) => ({
      id: category.id,
      name: category.name,
      description: category.description,
      active: category.active,
    }));
    this.requests = requests.map((request) => ({
      id: request.id,
      requesterId: request.requesterId,
      title: request.title,
      description: request.description,
      categoryId: request.categoryId,
      building: request.building,
      room: request.room,
      priority: request.priority,
      status: request.status,
      assignedTechnicianId: request.assignedTechnicianId,
      finalRepairTechnicianId: request.finalRepairTechnicianId,
      createdAt: request.createdAt.toISOString(),
      updatedAt: request.updatedAt.toISOString(),
      history: historiesByRequest.get(request.id) ?? [],
    }));
    this.feedback = feedback.map((item) => ({
      id: item.id,
      requestId: item.requestId,
      requesterId: item.requesterId,
      technicianId: item.technicianId,
      rating: item.rating,
      comment: item.comment,
      createdAt: item.createdAt.toISOString(),
    }));

    this.nextUserId = this.nextId(users.map((item) => item.id));
    this.nextCategoryId = this.nextId(categories.map((item) => item.id));
    this.nextRequestId = this.nextId(requests.map((item) => item.id));
    this.nextHistoryId = this.nextId(histories.map((item) => item.id));
    this.nextFeedbackId = this.nextId(feedback.map((item) => item.id));
  }

  private nextId(ids: number[]): number {
    return ids.length === 0 ? 1 : Math.max(...ids) + 1;
  }

  private async save(manager: EntityManager): Promise<void> {
    await manager.getRepository(UserEntity).save(this.users);
    await manager.getRepository(CategoryEntity).save(this.categories);
    await manager.getRepository(RequestEntity).save(
      this.requests.map(({ history: _history, ...request }) => ({
        ...request,
        createdAt: new Date(request.createdAt),
        updatedAt: new Date(request.updatedAt),
      })),
    );
    await manager.getRepository(StatusHistoryEntity).save(
      this.requests.flatMap((request) =>
        request.history.map((history) => ({
          ...history,
          requestId: request.id,
          timestamp: new Date(history.timestamp),
        })),
      ),
    );
    await manager.getRepository(FeedbackEntity).save(
      this.feedback.map((item) => ({
        ...item,
        createdAt: new Date(item.createdAt),
      })),
    );

    await this.setNextId(manager, 'users', this.nextUserId);
    await this.setNextId(manager, 'categories', this.nextCategoryId);
    await this.setNextId(manager, 'service_requests', this.nextRequestId);
    await this.setNextId(manager, 'status_history', this.nextHistoryId);
    await this.setNextId(manager, 'feedback', this.nextFeedbackId);
  }

  private async setNextId(
    manager: EntityManager,
    table: string,
    nextId: number,
  ): Promise<void> {
    await manager.query(
      "SELECT setval(pg_get_serial_sequence($1, 'id'), $2, false)",
      [table, nextId],
    );
  }
}