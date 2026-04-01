import type { TrackedDownload } from '$lib/downloader/types';

export function formatSize(bytes: number | null | undefined): string {
	if (bytes == null || bytes === 0) {
		return '-';
	}

	const units = ['B', 'KB', 'MB', 'GB', 'TB'];
	let value = bytes;
	let unitIndex = 0;
	while (value >= 1024 && unitIndex < units.length - 1) {
		value /= 1024;
		unitIndex += 1;
	}

	return `${value.toFixed(unitIndex === 0 ? 0 : 2)} ${units[unitIndex]}`;
}

export function shortHash(value: string | null | undefined): string {
	if (!value) {
		return '-';
	}
	return value.slice(0, 12);
}

export function formatTimestamp(value: string | null | undefined): string {
	if (!value) {
		return '-';
	}

	const date = new Date(value);
	if (Number.isNaN(date.getTime())) {
		return value;
	}

	return date.toLocaleString();
}

export function formatFingerprint(download: TrackedDownload): string {
	if (download.etag) {
		return `etag ${shortHash(download.etag)}`;
	}
	if (download.commit_hash) {
		return `commit ${shortHash(download.commit_hash)}`;
	}
	return 'No Hub fingerprint';
}

export function downloadStatusText(download: TrackedDownload | undefined): string {
	if (!download) {
		return '';
	}

	const when = formatTimestamp(download.last_downloaded_at);
	const count = download.download_count || 0;
	if (count > 1) {
		return `Last downloaded ${when} (${count}x)`;
	}

	return `Downloaded ${when}`;
}
