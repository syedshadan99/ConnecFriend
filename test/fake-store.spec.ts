import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { CategoriesService } from '../src/categories/categories.service.js';
import { FIXFLOW_STORE } from '../src/storage/fixflow-store.token.js';
import type { FixFlowStore } from '../src/storage/storage.interface.js';

const fakeStore: FixFlowStore = {
  users: [],
  categories: [],
  requests: [],
  feedback: [],
  nextUserId: 1,
  nextCategoryId: 1,
  nextRequestId: 1,
  nextHistoryId: 1,
  nextFeedbackId: 1,
  async runExclusive<T>(work: () => T | Promise<T>): Promise<T> {
    return work();
  },
};

describe('FIXFLOW_STORE provider replacement', () => {
  it('injects a fake store without changing CategoriesService', async () => {
    const testingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: FIXFLOW_STORE, useValue: fakeStore },
      ],
    }).compile();

    const service = testingModule.get(CategoriesService);
    await service.create({
      name: 'Fake Category',
      description: 'A category from the fake store',
    });

    expect(fakeStore.categories).toHaveLength(1);
    expect(fakeStore.categories[0].name).toBe('Fake Category');
  });
});
