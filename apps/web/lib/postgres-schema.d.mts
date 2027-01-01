import type { ClientBase } from "pg";

export function databaseSchema(connectionString: string): string;
export function selectDatabaseSchema(client: ClientBase, schema: string, local?: boolean): Promise<void>;
export function databasePoolOptions(connectionString: string): {
  connectionString: string;
  onConnect: (client: ClientBase) => Promise<void>;
};
