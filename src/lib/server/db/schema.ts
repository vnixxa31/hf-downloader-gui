import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const task = sqliteTable('task', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	title: text('title').notNull(),
	priority: integer('priority').notNull().default(1)
});

export const downloadedFile = sqliteTable(
	'downloaded_file',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		repoId: text('repo_id').notNull(),
		filePath: text('file_path').notNull(),
		localPath: text('local_path').notNull(),
		sizeBytes: integer('size_bytes'),
		etag: text('etag'),
		commitHash: text('commit_hash'),
		firstDownloadedAt: text('first_downloaded_at').notNull(),
		lastDownloadedAt: text('last_downloaded_at').notNull(),
		downloadCount: integer('download_count').notNull().default(1)
	},
	(table) => ({
		repoFileUnique: uniqueIndex('downloaded_file_repo_file_unique').on(table.repoId, table.filePath)
	})
);
