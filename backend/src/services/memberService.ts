// SERVICE: Members business logic & parameterized SQL queries.
import { pool } from '../database/db';
import { BadRequestError, ConflictError, NotFoundError } from '../models/AppError';
import { Member, MemberRow } from '../models/Member';

export interface MemberFilterOptions {
  isActive?: boolean;
  search?: string;
}

export class MemberService {
  async getAll(filters: MemberFilterOptions = {}): Promise<Member[]> {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (filters.isActive !== undefined) {
      values.push(filters.isActive);
      conditions.push(`is_active = $${values.length}`);
    }

    if (filters.search && filters.search.trim() !== '') {
      values.push(`%${filters.search.trim()}%`);
      const idx = values.length;
      conditions.push(
        `(first_name ILIKE $${idx} OR last_name ILIKE $${idx} OR (first_name || ' ' || last_name) ILIKE $${idx} OR mobile_number ILIKE $${idx})`
      );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await pool.query<MemberRow>(
      `SELECT * FROM members ${whereClause} ORDER BY member_id`,
      values
    );
    return result.rows.map(Member.fromRow);
  }

  async getById(id: number): Promise<Member> {
    const result = await pool.query<MemberRow>('SELECT * FROM members WHERE member_id = $1', [id]);
    if (result.rows.length === 0) {
      throw new NotFoundError(`Member with id ${id} not found`);
    }
    return Member.fromRow(result.rows[0]);
  }

  async create(
    firstName: string,
    lastName: string,
    mobileNumber: string,
    isActive = true
  ): Promise<Member> {
    const dup = await pool.query('SELECT 1 FROM members WHERE mobile_number = $1', [mobileNumber]);
    if (dup.rows.length > 0) {
      throw new ConflictError('Member with this mobile number already exists');
    }

    const result = await pool.query<MemberRow>(
      `INSERT INTO members (first_name, last_name, mobile_number, is_active)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [firstName, lastName, mobileNumber, isActive]
    );
    return Member.fromRow(result.rows[0]);
  }

  async update(
    id: number,
    changes: {
      firstName?: string;
      lastName?: string;
      mobileNumber?: string;
      isActive?: boolean;
    }
  ): Promise<Member> {
    if (changes.mobileNumber !== undefined) {
      const dup = await pool.query(
        'SELECT 1 FROM members WHERE mobile_number = $1 AND member_id <> $2',
        [changes.mobileNumber, id]
      );
      if (dup.rows.length > 0) {
        throw new ConflictError('Member with this mobile number already exists');
      }
    }

    const columns: Record<string, unknown> = {
      first_name: changes.firstName,
      last_name: changes.lastName,
      mobile_number: changes.mobileNumber,
      is_active: changes.isActive,
    };

    const setParts: string[] = [];
    const values: unknown[] = [];

    for (const [column, value] of Object.entries(columns)) {
      if (value !== undefined) {
        values.push(value);
        setParts.push(`${column} = $${values.length}`);
      }
    }

    if (setParts.length === 0) {
      throw new BadRequestError('Provide at least one field to update');
    }

    values.push(id);
    const result = await pool.query<MemberRow>(
      `UPDATE members SET ${setParts.join(', ')} WHERE member_id = $${values.length} RETURNING *`,
      values
    );
    if (result.rows.length === 0) {
      throw new NotFoundError(`Member with id ${id} not found`);
    }
    return Member.fromRow(result.rows[0]);
  }

  async delete(id: number): Promise<void> {
    const existing = await pool.query<MemberRow>('SELECT * FROM members WHERE member_id = $1', [
      id,
    ]);
    if (existing.rows.length === 0) {
      throw new NotFoundError(`Member with id ${id} not found`);
    }

    const activeBorrow = await pool.query(
      'SELECT 1 FROM borrow_records WHERE member_id = $1 AND is_returned = FALSE',
      [id]
    );
    if (activeBorrow.rows.length > 0) {
      throw new ConflictError('Cannot delete a member who currently has borrowed books');
    }

    await pool.query('DELETE FROM members WHERE member_id = $1', [id]);
  }
}

export const memberService = new MemberService();
