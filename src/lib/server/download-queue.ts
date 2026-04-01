import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { downloadFile, fileDownloadInfo, modelInfo, type RepoId } from '@huggingface/hub';
import { recordDownload } from '$lib/server/download-tracker';
import { env } from '$env/dynamic/private';

const DOWNLOAD_ROOT = path.resolve(env.DOWNLOADS_DIR?.trim() || 'downloads');
void mkdir(DOWNLOAD_ROOT, { recursive: true });

export type DownloadTaskStatus = 'queued' | 'downloading' | 'completed' | 'failed';

interface InternalTask {
	taskId: string;
	repoId: string;
	filePath: string;
	status: DownloadTaskStatus;
	message: string;
	localPath: string;
	token?: string;
	createdAt: number;
}

export interface PublicTask {
	task_id: string;
	repo_id: string;
	file_path: string;
	status: DownloadTaskStatus;
	message: string;
	local_path: string;
}

function toPublicTask(task: InternalTask): PublicTask {
	return {
		task_id: task.taskId,
		repo_id: task.repoId,
		file_path: task.filePath,
		status: task.status,
		message: task.message,
		local_path: task.localPath
	};
}

function sanitizeRelativeFilePath(filePath: string): string[] {
	const normalized = path.posix.normalize(filePath).replace(/^\/+/, '');
	const segments = normalized
		.split('/')
		.filter((segment) => segment && segment !== '.' && segment !== '..');

	if (segments.length === 0) {
		throw new Error('Invalid file path.');
	}

	return segments;
}

function asErrorMessage(error: unknown): string {
	if (error instanceof Error) {
		return error.message;
	}
	return String(error);
}

class DownloadQueueService {
	private readonly queue: string[] = [];
	private readonly tasks = new Map<string, InternalTask>();
	private readonly repoCommitCache = new Map<string, string>();
	private processing = false;

	addTasks(params: { repoId: string; files: string[]; token?: string | null }): string[] {
		const createdIds: string[] = [];
		for (const filePath of params.files) {
			const taskId = randomUUID().replaceAll('-', '');
			const task: InternalTask = {
				taskId,
				repoId: params.repoId,
				filePath,
				status: 'queued',
				message: 'Queued',
				localPath: '',
				token: params.token ?? undefined,
				createdAt: Date.now()
			};

			this.tasks.set(taskId, task);
			this.queue.push(taskId);
			createdIds.push(taskId);
		}

		void this.processQueue();
		return createdIds;
	}

	listTasks(): PublicTask[] {
		return [...this.tasks.values()]
			.sort((a, b) => b.createdAt - a.createdAt)
			.map((task) => toPublicTask(task));
	}

	private async processQueue(): Promise<void> {
		if (this.processing) {
			return;
		}
		this.processing = true;

		try {
			while (this.queue.length > 0) {
				const taskId = this.queue.shift();
				if (!taskId) {
					continue;
				}
				const task = this.tasks.get(taskId);
				if (!task) {
					continue;
				}
				await this.processTask(task);
			}
		} finally {
			this.processing = false;
		}
	}

	private async processTask(task: InternalTask): Promise<void> {
		task.status = 'downloading';
		task.message = 'Downloading...';

		try {
			const repo: RepoId = { type: 'model', name: task.repoId };
			const auth = task.token ? { accessToken: task.token } : {};
			const blob = await downloadFile({
				repo,
				path: task.filePath,
				...auth
			});

			if (!blob) {
				throw new Error('File not found on Hugging Face Hub.');
			}

			const repoDir = path.join(DOWNLOAD_ROOT, task.repoId.replaceAll('/', '__'));
			const safePathSegments = sanitizeRelativeFilePath(task.filePath);
			const outputPath = path.join(repoDir, ...safePathSegments);
			await mkdir(path.dirname(outputPath), { recursive: true });

			const buffer = Buffer.from(await blob.arrayBuffer());
			await writeFile(outputPath, buffer);

			let trackedSize: number | null = buffer.length;
			let etag: string | null = null;
			try {
				const downloadInfo = await fileDownloadInfo({
					repo,
					path: task.filePath,
					...auth
				});
				if (downloadInfo) {
					trackedSize = downloadInfo.size;
					etag = downloadInfo.etag;
				}
			} catch {
				// Metadata is optional for successful download tracking.
			}

			const commitHash = await this.resolveCommitHash(task.repoId, task.token);
			await recordDownload({
				repoId: task.repoId,
				filePath: task.filePath,
				localPath: outputPath,
				sizeBytes: trackedSize,
				etag,
				commitHash: commitHash ?? null
			});

			task.status = 'completed';
			task.message = 'Completed';
			task.localPath = outputPath;
		} catch (error: unknown) {
			task.status = 'failed';
			task.message = asErrorMessage(error);
		}
	}

	private async resolveCommitHash(repoId: string, token?: string): Promise<string | undefined> {
		const cached = this.repoCommitCache.get(repoId);
		if (cached) {
			return cached;
		}

		const auth = token ? { accessToken: token } : {};
		const info = await modelInfo({
			name: repoId,
			additionalFields: ['sha'],
			...auth
		});

		if (typeof info.sha === 'string' && info.sha.length > 0) {
			this.repoCommitCache.set(repoId, info.sha);
			return info.sha;
		}

		return undefined;
	}
}

declare global {
	// eslint-disable-next-line no-var
	var __hfDownloadQueueService: DownloadQueueService | undefined;
}

export const downloadQueueService =
	globalThis.__hfDownloadQueueService ??
	(globalThis.__hfDownloadQueueService = new DownloadQueueService());
