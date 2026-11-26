// MODEL: Members (members table)

export interface MemberRow {
  member_id: number;
  first_name: string;
  last_name: string;
  mobile_number: string;
  is_active: boolean;
  created_on: Date;
}

export class Member {
  public fullName: string;

  constructor(
    public memberId: number,
    public firstName: string,
    public lastName: string,
    public mobileNumber: string,
    public isActive: boolean,
    public createdOn: Date
  ) {
    this.fullName = `${firstName} ${lastName}`.trim();
  }

  static fromRow(row: MemberRow): Member {
    return new Member(
      row.member_id,
      row.first_name,
      row.last_name,
      row.mobile_number,
      row.is_active,
      row.created_on
    );
  }
}
