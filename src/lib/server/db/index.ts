import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema';
import { env } from '$env/dynamic/private';

let dbInstance: ReturnType<typeof drizzle> | null = null;

export function getDb() {
	if (dbInstance) {
		return dbInstance;
	}

	if (!env.DATABASE_URL) {
		throw new Error('DATABASE_URL is not set');
	}

	const client = createClient({ url: env.DATABASE_URL });
	dbInstance = drizzle(client, { schema });

	return dbInstance;
}
