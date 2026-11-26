// MODEL: UserAccounts (user_accounts table)
// Note: password is NEVER included on the UserAccount domain object returned by GET/POST APIs.

export interface UserAccountRow {
  user_id: number;
  user_name: string;
  password?: string;
  is_active: boolean;
  created_on: Date;
}

export class UserAccount {
  constructor(
    public userId: number,
    public userName: string,
    public isActive: boolean,
    public createdOn: Date
  ) {}

  static fromRow(row: UserAccountRow): UserAccount {
    return new UserAccount(row.user_id, row.user_name, row.is_active, row.created_on);
  }
}
