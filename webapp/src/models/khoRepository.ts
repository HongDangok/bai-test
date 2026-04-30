import { query } from '../database/connection';
import { Kho } from './types';

export class KhoRepository {
  static async create(data: Pick<Kho, 'ten_kho' | 'dia_chi'>): Promise<Kho> {
    const result = await query(
      `INSERT INTO kho (ten_kho, dia_chi)
       VALUES ($1, $2)
       RETURNING *`,
      [data.ten_kho, data.dia_chi ?? null]
    );
    return result.rows[0];
  }

  static async findAll(limit = 50, offset = 0): Promise<Kho[]> {
    const result = await query(
      `SELECT * FROM kho ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  }
}

