import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { FIXFLOW_STORE } from '../storage/fixflow-store.token.js';
import type {
  FixFlowStore,
  HistoryRecord,
  RequestRecord,
  UserRecord,
} from '../storage/storage.interface.js';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(@Inject(FIXFLOW_STORE) private readonly store: FixFlowStore) {}

  async onApplicationBootstrap(): Promise<void> {
    if (process.argv.includes('--reset')) {
      await this.store.reset?.();
    }

    await this.store.runExclusive(async () => {
      if (this.store.users.length > 0) return;

      const passwordHash = await bcrypt.hash('Password1', 10);

      const users: UserRecord[] = [
        { id: 1, fullName: 'Ayesha Khan', email: 'ayesha@example.com', passwordHash, role: 'REQUESTER', supportedCategoryIds: [] },
        { id: 2, fullName: 'Bilal Ahmed', email: 'bilal@example.com', passwordHash, role: 'REQUESTER', supportedCategoryIds: [] },
        { id: 3, fullName: 'Sara Electrician', email: 'sara.tech@example.com', passwordHash, role: 'TECHNICIAN', supportedCategoryIds: [1, 3] },
        { id: 4, fullName: 'Usman Plumber', email: 'usman.tech@example.com', passwordHash, role: 'TECHNICIAN', supportedCategoryIds: [2] },
        { id: 5, fullName: 'Hamza Furniture Tech', email: 'hamza.tech@example.com', passwordHash, role: 'TECHNICIAN', supportedCategoryIds: [4, 1] },
        { id: 6, fullName: 'Dispatch Officer', email: 'dispatcher@example.com', passwordHash, role: 'DISPATCHER', supportedCategoryIds: [] },
      ];
      this.store.users.push(...users);
      this.store.nextUserId = 7;

      this.store.categories.push(
        { id: 1, name: 'Electrical', description: 'Electrical faults and wiring repairs', active: true },
        { id: 2, name: 'Plumbing', description: 'Water leaks and plumbing repairs', active: true },
        { id: 3, name: 'IT Support', description: 'Network and computer support', active: true },
        { id: 4, name: 'Furniture', description: 'Tables chairs and campus furniture', active: true },
      );
      this.store.nextCategoryId = 5;

      const firstTime = '2026-11-27T09:00:00.000Z';
      const secondTime = '2026-11-27T10:00:00.000Z';

      const history = (
        requestId: number,
        oldStatus: string,
        newStatus: string,
        actorId: number,
        timestamp: string,
        note: string | null,
      ): HistoryRecord => ({
        id: this.store.nextHistoryId++,
        oldStatus,
        newStatus,
        actorId,
        timestamp,
        note,
      });

      const openRequest: RequestRecord = {
        id: 1,
        requesterId: 1,
        title: 'Projector not starting',
        description: 'The classroom projector does not start and shows no display signal.',
        categoryId: 3,
        building: 'CS Block',
        room: 'A-201',
        priority: 'HIGH',
        status: 'OPEN',
        assignedTechnicianId: null,
        finalRepairTechnicianId: null,
        createdAt: firstTime,
        updatedAt: firstTime,
        history: [history(1, 'NONE', 'OPEN', 1, firstTime, 'Request created')],
      };

      const assignedRequest: RequestRecord = {
        id: 2,
        requesterId: 1,
        title: 'Water tap is leaking',
        description: 'The washroom tap has a continuous leak near the sink handle.',
        categoryId: 2,
        building: 'Science Block',
        room: 'S-104',
        priority: 'MEDIUM',
        status: 'ASSIGNED',
        assignedTechnicianId: 4,
        finalRepairTechnicianId: null,
        createdAt: secondTime,
        updatedAt: secondTime,
        history: [
          history(2, 'NONE', 'OPEN', 1, secondTime, 'Request created'),
          history(2, 'OPEN', 'ASSIGNED', 6, secondTime, 'Technician assigned'),
        ],
      };

      const closedRequest: RequestRecord = {
        id: 3,
        requesterId: 2,
        title: 'Broken classroom chair',
        description: 'A classroom chair has a loose leg and must be repaired safely.',
        categoryId: 4,
        building: 'Main Block',
        room: 'M-12',
        priority: 'LOW',
        status: 'CLOSED',
        assignedTechnicianId: 5,
        finalRepairTechnicianId: 5,
        createdAt: firstTime,
        updatedAt: secondTime,
        history: [
          history(3, 'NONE', 'OPEN', 2, firstTime, 'Request created'),
          history(3, 'OPEN', 'ASSIGNED', 6, firstTime, 'Technician assigned'),
          history(3, 'ASSIGNED', 'IN_PROGRESS', 5, firstTime, 'Work started'),
          history(3, 'IN_PROGRESS', 'RESOLVED', 5, secondTime, 'Repaired the chair leg and tested stability'),
          history(3, 'RESOLVED', 'CLOSED', 2, secondTime, 'Requester confirmed completion'),
        ],
      };

      this.store.requests.push(openRequest, assignedRequest, closedRequest);
      this.store.nextRequestId = 4;

      console.log('Seed complete: 6 users, 4 categories, 3 representative requests');
    });
  }
}
