import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AuthenticatedPayload } from '../common/request.types.js';
import { FIXFLOW_STORE } from '../storage/fixflow-store.token.js';
import type { FixFlowStore } from '../storage/storage.interface.js';
import { FeedbackDto } from './dto/feedback.dto.js';

@Injectable()
export class ReportsService {
  constructor(@Inject(FIXFLOW_STORE) private readonly store: FixFlowStore) {}

  submitFeedback(requestId: number, dto: FeedbackDto, actor: AuthenticatedPayload) {
    return this.store.runExclusive(async () => {
      const request = this.store.requests.find((item) => item.id === requestId);
      if (!request) throw new NotFoundException('Request not found');

      if (request.requesterId !== actor.sub) {
        throw new ForbiddenException('Only the request owner can submit feedback');
      }
      if (request.status !== 'CLOSED') {
        throw new ConflictException('Feedback requires a CLOSED request');
      }

      const existing = this.store.feedback.find((item) => item.requestId === requestId);
      if (existing) {
        throw new ConflictException('Feedback already submitted for this request');
      }

      if (request.finalRepairTechnicianId === null) {
        throw new ConflictException('This closed request has no final repair technician');
      }

      const feedback = {
        id: this.store.nextFeedbackId++,
        requestId,
        requesterId: actor.sub,
        technicianId: request.finalRepairTechnicianId,
        rating: dto.rating,
        comment: dto.comment ?? null,
        createdAt: new Date().toISOString(),
      };
      this.store.feedback.push(feedback);
      return feedback;
    });
  }

  dashboard(actor: AuthenticatedPayload) {
    const statusNames = [
      'OPEN',
      'ASSIGNED',
      'IN_PROGRESS',
      'RESOLVED',
      'CLOSED',
      'CANCELLED',
    ] as const;

    if (actor.role === 'REQUESTER') {
      const ownRequests = this.store.requests.filter(
        (request) => request.requesterId === actor.sub,
      );
      const counts: Record<string, number> = {};
      for (const status of statusNames) {
        counts[status] = ownRequests.filter((request) => request.status === status).length;
      }
      return { role: 'REQUESTER', counts };
    }

    if (actor.role === 'TECHNICIAN') {
      const assignedRequests = this.store.requests.filter(
        (request) => request.assignedTechnicianId === actor.sub,
      );
      const counts: Record<string, number> = {};
      for (const status of statusNames) {
        counts[status] = assignedRequests.filter((request) => request.status === status).length;
      }
      const workload = assignedRequests.filter(
        (request) =>
          request.status === 'ASSIGNED' || request.status === 'IN_PROGRESS',
      ).length;
      return { role: 'TECHNICIAN', counts, workload };
    }

    const statusCounts: Record<string, number> = {};
    for (const status of statusNames) {
      statusCounts[status] = this.store.requests.filter(
        (request) => request.status === status,
      ).length;
    }

    const categoryCounts = this.store.categories.map((category) => ({
      categoryId: category.id,
      name: category.name,
      count: this.store.requests.filter(
        (request) => request.categoryId === category.id,
      ).length,
    }));

    const technicians = this.store.users.filter((user) => user.role === 'TECHNICIAN');
    const technicianWorkload = technicians.map((technician) => {
      const activeRequests = this.store.requests.filter(
        (request) =>
          request.assignedTechnicianId === technician.id &&
          (request.status === 'ASSIGNED' || request.status === 'IN_PROGRESS'),
      ).length;

      const feedback = this.store.feedback.filter(
        (item) => item.technicianId === technician.id,
      );
      let averageRating: number | null = null;
      if (feedback.length > 0) {
        const sum = feedback.reduce((total, item) => total + item.rating, 0);
        averageRating = Math.round((sum / feedback.length + Number.EPSILON) * 100) / 100;
      }

      return {
        technicianId: technician.id,
        fullName: technician.fullName,
        workload: activeRequests,
        feedbackCount: feedback.length,
        averageRating,
      };
    });

    return {
      role: 'DISPATCHER',
      counts: statusCounts,
      categoryCounts,
      technicians: technicianWorkload,
    };
  }
}
