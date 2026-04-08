import type { SQLiteDatabase } from '@/src/lib/sqlite';
import * as Crypto from 'expo-crypto';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  createdAt: string;
}

export class UserRepository {
  constructor(private db: SQLiteDatabase) {}

  async createUser(user: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    const id = Crypto.randomUUID();
    const createdAt = new Date().toISOString();
    
    await this.db.runAsync(
      `INSERT INTO users (id, name, email, password, createdAt) VALUES (?, ?, ?, ?, ?)`,
      [id, user.name, user.email, user.password || '', createdAt]
    );

    return {
      id,
      name: user.name,
      email: user.email,
      createdAt,
    };
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const user = await this.db.getFirstAsync<User>(
      'SELECT id, name, email, password, createdAt FROM users WHERE email = ?',
      [email]
    );
    return user || null;
  }

  async getUserById(id: string): Promise<User | null> {
    const user = await this.db.getFirstAsync<User>(
      'SELECT id, name, email, createdAt FROM users WHERE id = ?',
      [id]
    );
    return user || null;
  }
}
