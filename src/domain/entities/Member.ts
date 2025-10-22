import { MemberRole } from "../types/MemberRole";

export class Member {
  public readonly id: string;
  public readonly email: string;
  public readonly role: MemberRole;
  public readonly name?: string;
  constructor(props: {
    id: string;
    email: string;
    role: MemberRole;
    name?: string;
  }) {
    this.id = props.id;
    this.email = props.email;
    this.role = props.role;
    this.name = props.name;
  }
}
