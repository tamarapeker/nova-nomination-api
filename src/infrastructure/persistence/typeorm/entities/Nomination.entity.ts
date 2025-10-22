import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { MemberEntity } from "./Member.entity";
import { NominationStatus } from "../../../../domain/types/NominationStatus";

@Entity({ name: "nominations" })
export class NominationEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 255, nullable: false })
  email!: string;

  @Column({ type: "text", nullable: false })
  reason!: string;

  @Column({ type: "int", name: "score_community", nullable: false })
  scoreCommunity!: number;

  @Column({ type: "int", name: "score_talent", nullable: false })
  scoreTalent!: number;

  @Column({
    type: "enum",
    enum: ["pending", "rejected", "approved"],
    default: "pending",
  })
  status!: NominationStatus;

  @CreateDateColumn({ type: "timestamp", name: "created_at" })
  createdAt!: Date;

  @Column({ type: "uuid", name: "referrer_id" })
  referrerId!: string;

  @ManyToOne(() => MemberEntity)
  @JoinColumn({ name: "referrer_id" })
  referrer!: MemberEntity;
}
