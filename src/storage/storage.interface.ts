export type UserRole = 'REQUESTER' | 'TECHNICIAN' | 'DISPATCHER';

export interface UserRecord {
  id: number;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  supportedCategoryIds: number[];
}

export interface CategoryRecord {
  id: number;
  name: string;
  description: string;
  active: boolean;
}

export interface HistoryRecord {
  id: number;
  oldStatus: string;
  newStatus: string;
  actorId: number;
  timestamp: string;
  note: string | null;
}

export interface RequestRecord {
  id: number;
  requesterId: number;
  title: string;
  description: string;
  categoryId: number;
  building: string;
  room: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status:
    | 'OPEN'
    | 'ASSIGNED'
    | 'IN_PROGRESS'
    | 'RESOLVED'
    | 'CLOSED'
    | 'CANCELLED';
  assignedTechnicianId: number | null;
  finalRepairTechnicianId: number | null;
  createdAt: string;
  updatedAt: string;
  history: HistoryRecord[];
}

export interface FeedbackRecord {
  id: number;
  requestId: number;
  requesterId: number;
  technicianId: number;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface FixFlowStore {
  users: UserRecord[];
  categories: CategoryRecord[];
  requests: RequestRecord[];
  feedback: FeedbackRecord[];

  nextUserId: number;
  nextCategoryId: number;
  nextRequestId: number;
  nextHistoryId: number;
  nextFeedbackId: number;

  runExclusive: <T>(work: () => T | Promise<T>) => Promise<T>;
  reset?: () => Promise<void>;
}
