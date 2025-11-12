import { query } from '../config/database';
import { User } from '../types';
import logger from '../utils/logger';

export class UserService {
  async findByEmail(email: string): Promise<User | null> {
    try {
      const result = await query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error('Error finding user by email', { email, error });
      throw error;
    }
  }

  async findById(id: number): Promise<User | null> {
    try {
      const result = await query(
        'SELECT id, username, email, created_at, updated_at FROM users WHERE id = $1',
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error('Error finding user by id', { id, error });
      throw error;
    }
  }

  async create(username: string, email: string, passwordHash: string): Promise<User> {
    try {
      const result = await query(
        `INSERT INTO users (username, email, password_hash, created_at, updated_at)
         VALUES ($1, $2, $3, NOW(), NOW())
         RETURNING id, username, email, created_at, updated_at`,
        [username, email, passwordHash]
      );
      return result.rows[0];
    } catch (error) {
      logger.error('Error creating user', { username, email, error });
      throw error;
    }
  }

  async update(id: number, updates: Partial<User>): Promise<User> {
    try {
      const fields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (updates.username) {
        fields.push(`username = $${paramIndex++}`);
        values.push(updates.username);
      }
      if (updates.email) {
        fields.push(`email = $${paramIndex++}`);
        values.push(updates.email);
      }
      if (updates.password_hash) {
        fields.push(`password_hash = $${paramIndex++}`);
        values.push(updates.password_hash);
      }

      fields.push(`updated_at = NOW()`);
      values.push(id);

      const result = await query(
        `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramIndex}
         RETURNING id, username, email, created_at, updated_at`,
        values
      );
      return result.rows[0];
    } catch (error) {
      logger.error('Error updating user', { id, error });
      throw error;
    }
  }
}

export default new UserService();

