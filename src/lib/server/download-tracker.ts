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

export async function recordDownload(params: {
	repoId: string;
	filePath: string;
	localPath: string;
	sizeBytes: number | null;
	etag: string | null;
	commitHash: string | null;
}): Promise<void> {
	const db = getDb();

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
