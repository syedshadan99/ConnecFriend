import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  fullName!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  passwordHash!: string;

  @Column({
    type: 'enum',
    enum: ['REQUESTER', 'TECHNICIAN', 'DISPATCHER'],
  })
  role!: 'REQUESTER' | 'TECHNICIAN' | 'DISPATCHER';

  @Column('integer', { array: true, default: () => "'{}'" })
  supportedCategoryIds!: number[];
}

@Entity('categories')
export class CategoryEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column('text')
  description!: string;

  @Column({ default: true })
  active!: boolean;
}

@Entity('service_requests')
export class RequestEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('integer')
  requesterId!: number;

  @Column()
  title!: string;

  @Column('text')
  description!: string;

  @Column('integer')
  categoryId!: number;

  @Column()
  building!: string;

  @Column()
  room!: string;

  @Column({
    type: 'enum',
    enum: ['LOW', 'MEDIUM', 'HIGH'],
  })
  priority!: 'LOW' | 'MEDIUM' | 'HIGH';

  @Column({
    type: 'enum',
    enum: ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED'],
  })
  status!: 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | 'CANCELLED';

  @Column('integer', { nullable: true })
  assignedTechnicianId!: number | null;

  @Column('integer', { nullable: true })
  finalRepairTechnicianId!: number | null;

  @Column('timestamptz')
  createdAt!: Date;

  @Column('timestamptz')
  updatedAt!: Date;
}

@Entity('status_history')
export class StatusHistoryEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('integer')
  requestId!: number;

  @Column()
  oldStatus!: string;

  @Column()
  newStatus!: string;

  @Column('integer')
  actorId!: number;

  @Column('timestamptz')
  timestamp!: Date;

  @Column('text', { nullable: true })
  note!: string | null;
}

@Entity('feedback')
export class FeedbackEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('integer')
  requestId!: number;

  @Column('integer')
  requesterId!: number;

  @Column('integer')
  technicianId!: number;

  @Column('integer')
  rating!: number;

  @Column('text', { nullable: true })
  comment!: string | null;

  @Column('timestamptz')
  createdAt!: Date;
}