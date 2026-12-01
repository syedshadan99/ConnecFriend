import type { FixFlowStore } from './storage.interface.js';

export class InMemoryStore implements FixFlowStore {
  users: FixFlowStore['users'] = [];
  categories: FixFlowStore['categories'] = [];
  requests: FixFlowStore['requests'] = [];
  feedback: FixFlowStore['feedback'] = [];

  nextUserId = 1;
  nextCategoryId = 1;
  nextRequestId = 1;
  nextHistoryId = 1;
  nextFeedbackId = 1;

  private lastWork: Promise<unknown> = Promise.resolve();

  runExclusive<T>(work: () => T | Promise<T>): Promise<T> {
    const result = this.lastWork.then(async () => work());
    this.lastWork = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }
}
