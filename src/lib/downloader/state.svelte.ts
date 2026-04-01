import { browser } from '$app/environment';
import {
	downloadStatusText,
	formatFingerprint,
	formatSize,
	formatTimestamp,
	shortHash
} from '$lib/downloader/format';
import type { DownloadFilter, QueueTask, RepoFile, TrackedDownload } from '$lib/downloader/types';

interface RepoFilesResponse {
	repo_id?: string;
	files?: Array<{ path: string; size: number; quantizations: string[] }>;
	detail?: string;
}

interface QueueResponse {
	tasks?: QueueTask[];
}

interface DownloadsResponse {
	downloads?: TrackedDownload[];
}

export class DownloaderState {
	repoInput = $state('');
	tokenInput = $state('');
	searchQuery = $state('');
	downloadFilter = $state<DownloadFilter>('all');
	activeQuant = $state<string | null>(null);
	lastScrolledFilePath = $state<string | null>(null);
	loading = $state(false);
	error = $state(false);
	polling = $state(false);
	statusMsg = $state('No repo loaded.');
	repoId = $state('');
	files = $state<RepoFile[]>([]);
	tasks = $state<QueueTask[]>([]);
	downloads = $state<TrackedDownload[]>([]);
	darkMode = $state(false);

	quantTags = $derived.by(() => {
		const tags: Record<string, true> = {};
		for (const file of this.files) {
			for (const quantization of file.quantizations) {
				tags[quantization] = true;
			}
		}
		return Object.keys(tags).sort();
	});

	currentRepoDownloadsByPath = $derived.by(() => {
		const byPath: Record<string, TrackedDownload> = {};
		if (!this.repoId) {
			return byPath;
		}

		for (const download of this.downloads) {
			if (download.repo_id === this.repoId) {
				byPath[download.file_path] = download;
			}
		}

		return byPath;
	});

	filteredFiles = $derived.by(() => {
		let result = this.files;

		if (this.downloadFilter === 'downloaded') {
			result = result.filter((file) => !!this.currentRepoDownloadsByPath[file.path]);
		} else if (this.downloadFilter === 'not_downloaded') {
			result = result.filter((file) => !this.currentRepoDownloadsByPath[file.path]);
		}

		const query = this.searchQuery.trim().toLowerCase();
		if (query) {
			result = result.filter((file) => file.path.toLowerCase().includes(query));
		}

		return result;
	});

	selectedCount = $derived(this.files.filter((file) => file.selected).length);
	selectedSize = $derived(
		this.files.filter((file) => file.selected).reduce((sum, file) => sum + (file.size || 0), 0)
	);
	allVisibleSelected = $derived(
		this.filteredFiles.length > 0 && this.filteredFiles.every((file) => file.selected)
	);

	initializeTheme(): void {
		if (!browser) {
			return;
		}

		const saved = localStorage.getItem('theme');
		if (saved === 'dark') {
			this.darkMode = true;
		} else if (saved === 'light') {
			this.darkMode = false;
		} else {
			this.darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
		}

		this.syncThemeClass();
	}

	toggleTheme(): void {
		this.darkMode = !this.darkMode;
		if (browser) {
			localStorage.setItem('theme', this.darkMode ? 'dark' : 'light');
		}
		this.syncThemeClass();
	}

	startPolling(intervalMs = 2000): () => void {
		void this.refreshQueue();
		void this.refreshDownloads();

		const handle = setInterval(() => {
			void this.refreshQueue();
			void this.refreshDownloads();
		}, intervalMs);

		return () => clearInterval(handle);
	}

	toggleDownloadFilter(mode: Exclude<DownloadFilter, 'all'>): void {
		this.downloadFilter = this.downloadFilter === mode ? 'all' : mode;
	}

	toggleAll(checked: boolean): void {
		for (const file of this.filteredFiles) {
			file.selected = checked;
		}
	}

	toggleQuant(quantization: string): void {
		const matches = this.files.filter((file) => file.quantizations.includes(quantization));
		if (matches.length === 0) {
			this.activeQuant = quantization;
			this.lastScrolledFilePath = null;
			return;
		}

		for (const file of matches) {
			file.selected = true;
		}

		this.activeQuant = quantization;
		const visibleMatch = this.filteredFiles.find((file) =>
			file.quantizations.includes(quantization)
		);
		this.lastScrolledFilePath = visibleMatch?.path ?? null;
	}

	selectVisible(): void {
		for (const file of this.filteredFiles) {
			file.selected = true;
		}
	}

	clearSelection(): void {
		for (const file of this.files) {
			file.selected = false;
		}
		this.lastScrolledFilePath = null;
	}

	async loadFiles(): Promise<void> {
		const input = this.repoInput.trim();
		if (!input) {
			return;
		}

		this.loading = true;
		this.error = false;
		this.statusMsg = 'Loading files...';
		this.files = [];
		this.activeQuant = null;
		this.lastScrolledFilePath = null;

		try {
			const response = await fetch('/api/repo/files', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					repo_input: input,
					token: this.tokenInput.trim() || null
				})
			});

			const data = (await response.json()) as RepoFilesResponse;
			if (!response.ok) {
				this.error = true;
				this.statusMsg = data.detail || 'Failed to load repo.';
				return;
			}

			this.repoId = typeof data.repo_id === 'string' ? data.repo_id : '';
			this.files = Array.isArray(data.files)
				? data.files.map((file) => ({
						path: file.path,
						size: file.size,
						quantizations: Array.isArray(file.quantizations) ? file.quantizations : [],
						selected: false
					}))
				: [];

			this.statusMsg = `Loaded ${this.files.length} files from ${this.repoId}`;
		} catch (requestError: unknown) {
			this.error = true;
			this.statusMsg = `Network error: ${requestError instanceof Error ? requestError.message : 'Unknown error'}`;
		} finally {
			this.loading = false;
		}
	}

	async addToQueue(): Promise<void> {
		const selected = this.files.filter((file) => file.selected).map((file) => file.path);
		if (!selected.length || !this.repoId) {
			return;
		}

		const response = await fetch('/api/queue/add', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				repo_id: this.repoId,
				files: selected,
				token: this.tokenInput.trim() || null
			})
		});

		if (response.ok) {
			this.clearSelection();
			await this.refreshQueue();
			await this.refreshDownloads();
		}
	}

	async refreshQueue(): Promise<void> {
		try {
			const response = await fetch('/api/queue');
			const data = (await response.json()) as QueueResponse;
			if (response.ok && Array.isArray(data.tasks)) {
				this.tasks = data.tasks;
				this.polling = this.tasks.some(
					(task) => task.status === 'queued' || task.status === 'downloading'
				);
			}
		} catch {
			// Keep previous state if polling fails.
		}
	}

	async refreshDownloads(): Promise<void> {
		try {
			const response = await fetch('/api/downloads');
			const data = (await response.json()) as DownloadsResponse;
			if (response.ok && Array.isArray(data.downloads)) {
				this.downloads = data.downloads;
			}
		} catch {
			// Keep previous state if polling fails.
		}
	}

	formatSize = formatSize;
	shortHash = shortHash;
	formatTimestamp = formatTimestamp;
	formatFingerprint = formatFingerprint;
	downloadStatusText = downloadStatusText;

	private syncThemeClass(): void {
		if (!browser) {
			return;
		}
		document.documentElement.classList.toggle('dark', this.darkMode);
	}
}
