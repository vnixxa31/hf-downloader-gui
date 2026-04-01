import { defineConfig } from 'drizzle-kit';
import path from 'node:path';

const databaseUrl =
	process.env.DATABASE_URL ||
	`file:${path.resolve(process.env.DATA_DIR?.trim() || 'data', 'local.db')}`;

export default defineConfig({
	schema: './src/lib/server/db/schema.ts',
	dialect: 'sqlite',
	dbCredentials: { url: databaseUrl },
	verbose: true,
	strict: true
});
