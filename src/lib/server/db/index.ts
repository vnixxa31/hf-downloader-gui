import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import path from 'node:path';
import * as schema from './schema';
import { env } from '$env/dynamic/private';

let dbInstance: ReturnType<typeof drizzle> | null = null;

function resolveDatabaseUrl(): string {
	if (env.DATABASE_URL) {
		return env.DATABASE_URL;
	}

	const dataDir = env.DATA_DIR?.trim() || 'data';
	const dbPath = path.resolve(dataDir, 'local.db');
	return `file:${dbPath}`;
}

export function getDb() {
	if (dbInstance) {
		return dbInstance;
	}

	const client = createClient({ url: resolveDatabaseUrl() });
	dbInstance = drizzle(client, { schema });

	return dbInstance;
}
