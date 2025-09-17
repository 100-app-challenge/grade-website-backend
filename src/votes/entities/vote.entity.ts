// src/entities/vote.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('votes')
export class Vote {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @Index()
  userId: string;

  @Column()
  @Index()
  domain: string;

  @Column({ length: 500 })
  @Index()
  url: string;

  @Column()
  ipAddress: string;

  @Column({ type: 'boolean' })
  @Index()
  isUpvote: boolean; // true: 好评, false: 差评

  @CreateDateColumn()
  createdAt: Date;
}
