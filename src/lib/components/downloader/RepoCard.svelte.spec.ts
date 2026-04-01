import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import RepoCard from '$lib/components/downloader/RepoCard.svelte';
import { DownloaderState } from '$lib/downloader/state.svelte';

describe('RepoCard', () => {
	it('renders and triggers load action', async () => {
		const state = new DownloaderState();
		state.statusMsg = 'No repo loaded.';
		const spy = vi.spyOn(state, 'loadFiles').mockResolvedValue();

		render(RepoCard, { state });

		await page.getByRole('button', { name: 'Load Files' }).click();
		expect(spy).toHaveBeenCalledTimes(1);
		await expect.element(page.getByText('No repo loaded.')).toBeInTheDocument();
	});
});
