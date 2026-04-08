import { type PropsWithChildren } from 'react';

export interface SQLiteRunResult {
  changes: number;
  lastInsertRowId: number;
}

export interface SQLiteDatabase {
  execAsync: (source: string) => Promise<void>;
  getAllAsync: <T>(source: string, params?: unknown[]) => Promise<T[]>;
  getFirstAsync: <T>(source: string, params?: unknown[]) => Promise<T | null>;
  runAsync: (source: string, params?: unknown[]) => Promise<SQLiteRunResult>;
}

export interface SQLiteProviderProps extends PropsWithChildren {
  databaseName?: string;
  onInit?: (db: SQLiteDatabase) => Promise<void> | void;
}

const noopResult: SQLiteRunResult = {
  changes: 0,
  lastInsertRowId: 0,
};

const webDatabase: SQLiteDatabase = {
  async execAsync() {},
  async getAllAsync<T>() {
    return [] as T[];
  },
  async getFirstAsync<T>() {
    return null as T | null;
  },
  async runAsync() {
    return noopResult;
  },
};

export function SQLiteProvider({ children, onInit }: SQLiteProviderProps) {
  if (onInit) {
    void onInit(webDatabase);
  }

  return children;
}

export function useSQLiteContext() {
  return webDatabase;
}
