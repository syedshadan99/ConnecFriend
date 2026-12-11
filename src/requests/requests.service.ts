import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AuthenticatedPayload } from '../common/request.types.js';
import { FIXFLOW_STORE } from '../storage/fixflow-store.token.js';
import type {
  FixFlowStore,
  HistoryRecord,
  RequestRecord,
} from '../storage/storage.interface.js';
import {
  AssignRequestDto,
  CreateRequestDto,
  ListRequestsDto,
  ReopenRequestDto,
  ResolveRequestDto,
  UpdateRequestDto,
} from './dto/request.dto.js';

@Injectable()
export class RequestsService {
  constructor(@Inject(FIXFLOW_STORE) private readonly store: FixFlowStore) {}

  private now(): string {
    return new Date().toISOString();
  }

  private findRequestOrThrow(id: number): RequestRecord {
    const request = this.store.requests.find((item) => item.id === id);
    if (!request) throw new NotFoundException('Request not found');
    return request;
  }

  private countActive(requesterId: number): number {
    return this.store.requests.filter(
      (item) =>
        item.requesterId === requesterId &&
        item.status !== 'CLOSED' &&
        item.status !== 'CANCELLED',
    ).length;
  }

  private addHistory(
    request: RequestRecord,
    oldStatus: string,
    newStatus: string,
    actorId: number,
    note: string | null,
  ): void {
    const history: HistoryRecord = {
      id: this.store.nextHistoryId++,
      oldStatus,
      newStatus,
      actorId,
      timestamp: this.now(),
      note,
    };
    request.history.push(history);
  }

  create(dto: CreateRequestDto, actor: AuthenticatedPayload) {
    console.log(`SERVICE create request actorId=${actor.sub}`);
    return this.store.runExclusive(async () => {
      const category = this.store.categories.find((item) => item.id === dto.categoryId);
      if (!category) throw new NotFoundException('Category not found');
      if (!category.active) throw new ConflictException('Category is deactivated');
      if (this.countActive(actor.sub) >= 5) {
        throw new ConflictException('Maximum of 5 active requests reached');
      }

      const timestamp = this.now();
      const request: RequestRecord = {
        id: this.store.nextRequestId++,
        requesterId: actor.sub,
        title: dto.title,
        description: dto.description,
        categoryId: dto.categoryId,
        building: dto.building,
        room: dto.room,
        priority: dto.priority,
        status: 'OPEN',
        assignedTechnicianId: null,
        finalRepairTechnicianId: null,
        createdAt: timestamp,
        updatedAt: timestamp,
        history: [],
      };
      this.addHistory(request, 'NONE', 'OPEN', actor.sub, 'Request created');
      request.updatedAt = request.history[0].timestamp;
      this.store.requests.push(request);
      return request;
    });
  }

  update(id: number, dto: UpdateRequestDto, actor: AuthenticatedPayload) {
    return this.store.runExclusive(async () => {
      if (
        dto.title === undefined &&
        dto.description === undefined &&
        dto.categoryId === undefined &&
        dto.building === undefined &&
        dto.room === undefined &&
        dto.priority === undefined
      ) {
        throw new BadRequestException('Update body cannot be empty');
      }

      const request = this.findRequestOrThrow(id);
      if (request.requesterId !== actor.sub) {
        throw new ForbiddenException('You can only edit your own requests');
      }
      if (request.status !== 'OPEN') {
        throw new ConflictException('Only OPEN requests can be edited');
      }

      if (dto.categoryId !== undefined) {
        const category = this.store.categories.find((item) => item.id === dto.categoryId);
        if (!category) throw new NotFoundException('Category not found');
        if (!category.active) throw new ConflictException('Category is deactivated');
      }

      if (dto.title !== undefined) request.title = dto.title;
      if (dto.description !== undefined) request.description = dto.description;
      if (dto.categoryId !== undefined) request.categoryId = dto.categoryId;
      if (dto.building !== undefined) request.building = dto.building;
      if (dto.room !== undefined) request.room = dto.room;
      if (dto.priority !== undefined) request.priority = dto.priority;
      request.updatedAt = this.now();
      return request;
    });
  }

  cancel(id: number, actor: AuthenticatedPayload) {
    return this.store.runExclusive(async () => {
      const request = this.findRequestOrThrow(id);
      if (request.requesterId !== actor.sub) {
        throw new ForbiddenException('You can only cancel your own requests');
      }
      if (request.status !== 'OPEN') {
        throw new ConflictException('Only OPEN requests can be cancelled');
      }

      this.addHistory(request, 'OPEN', 'CANCELLED', actor.sub, 'Request cancelled');
      request.status = 'CANCELLED';
      request.assignedTechnicianId = null;
      request.updatedAt = this.now();
      return request;
    });
  }

  list(dto: ListRequestsDto, actor: AuthenticatedPayload) {
    let scoped = this.store.requests.slice();

    if (actor.role === 'REQUESTER') {
      scoped = scoped.filter((item) => item.requesterId === actor.sub);
    } else if (actor.role === 'TECHNICIAN') {
      scoped = scoped.filter((item) => item.assignedTechnicianId === actor.sub);
    }

    if (dto.title) {
      const title = dto.title.toLowerCase();
      scoped = scoped.filter((item) => item.title.toLowerCase().includes(title));
    }
    if (dto.categoryId !== undefined) {
      scoped = scoped.filter((item) => item.categoryId === dto.categoryId);
    }
    if (dto.status !== undefined) {
      scoped = scoped.filter((item) => item.status === dto.status);
    }
    if (dto.priority !== undefined) {
      scoped = scoped.filter((item) => item.priority === dto.priority);
    }

    scoped.sort((first, second) => {
      const timeDifference = second.createdAt.localeCompare(first.createdAt);
      if (timeDifference !== 0) return timeDifference;
      return second.id - first.id;
    });

    const total = scoped.length;
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;
    const start = (page - 1) * limit;

    return {
      items: scoped.slice(start, start + limit),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  details(id: number, actor: AuthenticatedPayload) {
    const request = this.findRequestOrThrow(id);

    if (actor.role === 'REQUESTER' && request.requesterId !== actor.sub) {
      throw new ForbiddenException('You do not have permission to view this request');
    }
    if (
      actor.role === 'TECHNICIAN' &&
      request.assignedTechnicianId !== actor.sub
    ) {
      throw new ForbiddenException('You do not have permission to view this request');
    }

    const technician = this.store.users.find(
      (user) => user.id === request.assignedTechnicianId,
    );
    const assignment = technician
      ? { technicianId: technician.id, fullName: technician.fullName }
      : null;

    const history = request.history.slice().sort((first, second) => {
      const timeDifference = first.timestamp.localeCompare(second.timestamp);
      if (timeDifference !== 0) return timeDifference;
      return first.id - second.id;
    });

    return { request, assignment, history };
  }

  assign(id: number, dto: AssignRequestDto, actor: AuthenticatedPayload) {
    return this.store.runExclusive(async () => {
      const request = this.findRequestOrThrow(id);
      if (request.status !== 'OPEN') {
        throw new ConflictException('Only OPEN requests can be assigned');
      }

      const technician = this.store.users.find(
        (user) => user.id === dto.technicianId,
      );
      if (!technician || technician.role !== 'TECHNICIAN') {
        throw new NotFoundException('Technician not found');
      }
      if (!technician.supportedCategoryIds.includes(request.categoryId)) {
        throw new ConflictException('Technician does not support this category');
      }

      const workload = this.store.requests.filter(
        (item) =>
          item.assignedTechnicianId === technician.id &&
          (item.status === 'ASSIGNED' || item.status === 'IN_PROGRESS'),
      ).length;
      if (workload >= 3) {
        throw new ConflictException('Technician has reached the 3-job capacity limit');
      }

      this.addHistory(request, 'OPEN', 'ASSIGNED', actor.sub, 'Technician assigned');
      request.status = 'ASSIGNED';
      request.assignedTechnicianId = technician.id;
      request.updatedAt = this.now();
      return request;
    });
  }

  start(id: number, actor: AuthenticatedPayload) {
    return this.store.runExclusive(async () => {
      const request = this.findRequestOrThrow(id);
      if (request.assignedTechnicianId !== actor.sub) {
        throw new ForbiddenException('You are not assigned to this request');
      }
      if (request.status !== 'ASSIGNED') {
        throw new ConflictException('Only ASSIGNED requests can be started');
      }

      this.addHistory(request, 'ASSIGNED', 'IN_PROGRESS', actor.sub, 'Work started');
      request.status = 'IN_PROGRESS';
      request.updatedAt = this.now();
      return request;
    });
  }

  resolve(id: number, dto: ResolveRequestDto, actor: AuthenticatedPayload) {
    return this.store.runExclusive(async () => {
      const request = this.findRequestOrThrow(id);
      if (request.assignedTechnicianId !== actor.sub) {
        throw new ForbiddenException('You are not assigned to this request');
      }
      if (request.status !== 'IN_PROGRESS') {
        throw new ConflictException('Only IN_PROGRESS requests can be resolved');
      }

      this.addHistory(
        request,
        'IN_PROGRESS',
        'RESOLVED',
        actor.sub,
        dto.resolutionNote,
      );
      request.status = 'RESOLVED';
      request.finalRepairTechnicianId = actor.sub;
      request.updatedAt = this.now();
      return request;
    });
  }

  close(id: number, actor: AuthenticatedPayload) {
    return this.store.runExclusive(async () => {
      const request = this.findRequestOrThrow(id);
      if (request.requesterId !== actor.sub) {
        throw new ForbiddenException('You can only close your own requests');
      }
      if (request.status !== 'RESOLVED') {
        throw new ConflictException('Only RESOLVED requests can be closed');
      }

      this.addHistory(request, 'RESOLVED', 'CLOSED', actor.sub, 'Requester confirmed completion');
      request.status = 'CLOSED';
      request.updatedAt = this.now();
      return request;
    });
  }

  reopen(id: number, dto: ReopenRequestDto, actor: AuthenticatedPayload) {
    return this.store.runExclusive(async () => {
      const request = this.findRequestOrThrow(id);
      if (request.requesterId !== actor.sub) {
        throw new ForbiddenException('You can only reopen your own requests');
      }
      if (request.status !== 'RESOLVED') {
        throw new ConflictException('Only RESOLVED requests can be reopened');
      }
      if (this.countActive(actor.sub) >= 5) {
        throw new ConflictException('Reopen would exceed the 5 active request limit');
      }

      this.addHistory(request, 'RESOLVED', 'OPEN', actor.sub, dto.reason);
      request.status = 'OPEN';
      request.assignedTechnicianId = null;
      request.updatedAt = this.now();
      return request;
    });
  }
}
