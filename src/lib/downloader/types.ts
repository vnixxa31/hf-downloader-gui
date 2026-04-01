export type DownloadFilter = 'all' | 'downloaded' | 'not_downloaded';
export type TaskStatus = 'queued' | 'downloading' | 'completed' | 'failed';

export interface RepoFile {
	path: string;
	size: number;
	quantizations: string[];
	selected: boolean;
}

export interface QueueTask {
	task_id: string;
	repo_id: string;
	file_path: string;
	status: TaskStatus;
	message: string;
	local_path: string;
}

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
