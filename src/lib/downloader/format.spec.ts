import { describe, expect, it } from 'vitest';
import { downloadStatusText, formatSize, formatTimestamp, shortHash } from '$lib/downloader/format';
import type { TrackedDownload } from '$lib/downloader/types';

describe('downloader format utilities', () => {
	it('formats bytes to human-readable values', () => {
		expect(formatSize(null)).toBe('-');
		expect(formatSize(0)).toBe('-');
		expect(formatSize(1024)).toBe('1.00 KB');
		expect(formatSize(5 * 1024 * 1024)).toBe('5.00 MB');
	});

	it('shortens hashes deterministically', () => {
		expect(shortHash(undefined)).toBe('-');
		expect(shortHash('1234567890abcdef')).toBe('1234567890ab');
	});

	it('handles timestamps with fallback', () => {
		expect(formatTimestamp(null)).toBe('-');
		expect(formatTimestamp('not-a-date')).toBe('not-a-date');
	});

	it('formats download status labels', () => {
		const item: TrackedDownload = {
			repo_id: 'test/repo',
			file_path: 'model.gguf',
			local_path: '/tmp/model.gguf',
			size_bytes: 1,
			etag: null,
			commit_hash: null,
			first_downloaded_at: new Date().toISOString(),
			last_downloaded_at: new Date().toISOString(),
			download_count: 2,
			quantizations: []
		};
		expect(downloadStatusText(item)).toContain('Last downloaded');
		expect(downloadStatusText(undefined)).toBe('');
	});
});
