import { NominationStatus } from "../types/NominationStatus";
import { Member } from "./Member";

export class Nomination {
  public readonly id: string;
  public readonly email: string;
  public readonly reason: string;
  public readonly scoreCommunity: number;
  public readonly scoreTalent: number;
  public readonly status: NominationStatus;
  public readonly createdAt: Date;
  public readonly referrerId: string;
  public readonly referrer?: Member;

  constructor(props: {
    id: string;
    email: string;
    reason: string;
    scoreCommunity: number;
    scoreTalent: number;
    status: NominationStatus;
    createdAt: Date;
    referrerId: string;
    referrer?: Member;
  }) {
    this.id = props.id;
    this.email = props.email;
    this.reason = props.reason;
    this.scoreCommunity = props.scoreCommunity;
    this.scoreTalent = props.scoreTalent;
    this.status = props.status;
    this.createdAt = props.createdAt;
    this.referrerId = props.referrerId;
    this.referrer = props.referrer;
  }

  public static create(props: {
    email: string;
    reason: string;
    scoreCommunity: number;
    scoreTalent: number;
    referrerId: string;
  }) {
    const id = crypto.randomUUID();
    const status: NominationStatus =
      props.scoreTalent < 8
        ? NominationStatus.REJECTED
        : NominationStatus.PENDING;
    const createdAt = new Date();
    return new Nomination({ ...props, id, status, createdAt });
  }
}
