// SERVICE: UserAccounts business logic & SQL queries.
// Never returns the password column in any UserAccount object.
import { pool } from '../database/db';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../models/AppError';
import { UserAccount, UserAccountRow } from '../models/UserAccount';

export class UserService {
  async login(userName: string, password: string): Promise<UserAccount> {
    const result = await pool.query<UserAccountRow>(
      'SELECT user_id, user_name, password, is_active, created_on FROM user_accounts WHERE user_name = $1',
      [userName]
    );
    if (result.rows.length === 0 || result.rows[0].password !== password) {
      throw new UnauthorizedError('Invalid username or password');
    }
    const userRow = result.rows[0];
    if (!userRow.is_active) {
      throw new ForbiddenError('User account is inactive');
    }
    return UserAccount.fromRow(userRow);
  }

  async register(userName: string, password: string, isActive = true): Promise<UserAccount> {
    const existing = await pool.query(
      'SELECT 1 FROM user_accounts WHERE LOWER(user_name) = LOWER($1)',
      [userName]
    );
    if (existing.rows.length > 0) {
      throw new ConflictError('Username already exists');
    }

    const result = await pool.query<UserAccountRow>(
      `INSERT INTO user_accounts (user_name, password, is_active)
       VALUES ($1, $2, $3)
       RETURNING user_id, user_name, is_active, created_on`,
      [userName, password, isActive]
    );
    return UserAccount.fromRow(result.rows[0]);
  }

  async getAll(): Promise<UserAccount[]> {
    const result = await pool.query<UserAccountRow>(
      'SELECT user_id, user_name, is_active, created_on FROM user_accounts ORDER BY user_id'
    );
    return result.rows.map(UserAccount.fromRow);
  }

  async getById(id: number): Promise<UserAccount> {
    const result = await pool.query<UserAccountRow>(
      'SELECT user_id, user_name, is_active, created_on FROM user_accounts WHERE user_id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      throw new NotFoundError(`User with id ${id} not found`);
    }
    return UserAccount.fromRow(result.rows[0]);
  }

  async update(
    id: number,
    changes: { userName?: string; password?: string; isActive?: boolean }
  ): Promise<UserAccount> {
    if (changes.userName !== undefined) {
      const duplicate = await pool.query(
        'SELECT 1 FROM user_accounts WHERE LOWER(user_name) = LOWER($1) AND user_id <> $2',
        [changes.userName, id]
      );
      if (duplicate.rows.length > 0) {
        throw new ConflictError('Username already exists');
      }
    }

    const columns: Record<string, unknown> = {
      user_name: changes.userName,
      password: changes.password,
      is_active: changes.isActive,
    };
    const setParts: string[] = [];
    const values: unknown[] = [];

    for (const [col, val] of Object.entries(columns)) {
      if (val !== undefined) {
        values.push(val);
        setParts.push(`${col} = $${values.length}`);
      }
    }
    if (setParts.length === 0) {
      throw new BadRequestError('Provide at least one field to update');
    }

    values.push(id);
    const result = await pool.query<UserAccountRow>(
      `UPDATE user_accounts
       SET ${setParts.join(', ')}
       WHERE user_id = $${values.length}
       RETURNING user_id, user_name, is_active, created_on`,
      values
    );
    if (result.rows.length === 0) {
      throw new NotFoundError(`User with id ${id} not found`);
    }
    return UserAccount.fromRow(result.rows[0]);
  }
}

export const userService = new UserService();
