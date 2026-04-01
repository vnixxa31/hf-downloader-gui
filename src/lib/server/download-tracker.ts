import { desc, sql } from 'drizzle-orm';
import { getDb } from '$lib/server/db';
import { downloadedFile } from '$lib/server/db/schema';
import { detectQuantizations } from '$lib/server/hf';

export interface TrackedDownload {
	repo_id: string;
	file_path: string;
	local_path: string;
	size_bytes: number | null;
	etag: string | null;
	commit_hash: string | null;
	first_downloaded_at: string;
	last_downloaded_at: string;
	download_count: number;
	quantizations: string[];
}

let tableReady = false;

async function ensureDownloadedFileTable(): Promise<void> {
	if (tableReady) {
		return;
	}

	const db = getDb();

	await db.run(sql`
		CREATE TABLE IF NOT EXISTS downloaded_file (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			repo_id TEXT NOT NULL,
			file_path TEXT NOT NULL,
			local_path TEXT NOT NULL,
			size_bytes INTEGER,
			etag TEXT,
			commit_hash TEXT,
			first_downloaded_at TEXT NOT NULL,
			last_downloaded_at TEXT NOT NULL,
			download_count INTEGER NOT NULL DEFAULT 1
		)
	`);
	await db.run(
		sql`CREATE UNIQUE INDEX IF NOT EXISTS downloaded_file_repo_file_unique ON downloaded_file (repo_id, file_path)`
	);

	tableReady = true;
}

export async function recordDownload(params: {
	repoId: string;
	filePath: string;
	localPath: string;
	sizeBytes: number | null;
	etag: string | null;
	commitHash: string | null;
}): Promise<void> {
	const db = getDb();
	await ensureDownloadedFileTable();

	const now = new Date().toISOString();
	await db
		.insert(downloadedFile)
		.values({
			repoId: params.repoId,
			filePath: params.filePath,
			localPath: params.localPath,
			sizeBytes: params.sizeBytes,
			etag: params.etag,
			commitHash: params.commitHash,
			firstDownloadedAt: now,
			lastDownloadedAt: now,
			downloadCount: 1
		})
		.onConflictDoUpdate({
			target: [downloadedFile.repoId, downloadedFile.filePath],
			set: {
				localPath: params.localPath,
				sizeBytes: sql`coalesce(excluded.size_bytes, ${downloadedFile.sizeBytes})`,
				etag: sql`coalesce(excluded.etag, ${downloadedFile.etag})`,
				commitHash: sql`coalesce(excluded.commit_hash, ${downloadedFile.commitHash})`,
				lastDownloadedAt: now,
				downloadCount: sql`${downloadedFile.downloadCount} + 1`
			}
		});
}

export async function listTrackedDownloads(): Promise<TrackedDownload[]> {
	const db = getDb();
	await ensureDownloadedFileTable();

	const rows = await db
		.select()
		.from(downloadedFile)
		.orderBy(desc(downloadedFile.lastDownloadedAt), desc(downloadedFile.id));

	return rows.map((row) => ({
		repo_id: row.repoId,
		file_path: row.filePath,
		local_path: row.localPath,
		size_bytes: row.sizeBytes,
		etag: row.etag,
		commit_hash: row.commitHash,
		first_downloaded_at: row.firstDownloadedAt,
		last_downloaded_at: row.lastDownloadedAt,
		download_count: row.downloadCount,
		quantizations: detectQuantizations(row.filePath)
	}));
}
