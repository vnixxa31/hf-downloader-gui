<script lang="ts">
	import type { DownloaderState } from '$lib/downloader/state.svelte';

	let { state }: { state: DownloaderState } = $props();
</script>

<section class="border border-[#D4D0C8] bg-white p-5 dark:border-[#3A3734] dark:bg-[#1E1D1B]">
	<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
		<div>
			<h2 class="font-['Instrument_Serif'] text-[20px] leading-[1.3] tracking-[-0.01em]">Tracked Downloads</h2>
			<span class="mt-1 block text-[11px] text-[#9C9690] dark:text-[#6B6560]">
				Durable inventory from SQLite, ordered by last successful download.
			</span>
		</div>
		<span class="text-[11px] text-[#9C9690] dark:text-[#6B6560]">{state.downloads.length} file(s)</span>
	</div>
	<div class="overflow-hidden border border-[#D4D0C8] dark:border-[#3A3734]">
		<div class="max-h-90 overflow-auto">
			<table class="w-full border-collapse text-xs">
				<thead class="sticky top-0 z-10">
					<tr>
						<th class="border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">Repo</th>
						<th class="border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">File</th>
						<th class="w-25 border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-right text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">Size</th>
						<th class="border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">Fingerprint</th>
						<th class="border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">Last Download</th>
						<th class="border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-right text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">Count</th>
					</tr>
				</thead>
				<tbody>
					{#each state.downloads as download (download.repo_id + '::' + download.file_path)}
						<tr class="border-b border-[#D4D0C8] dark:border-[#3A3734]">
							<td class="px-3 py-1.5"><code class="text-[11px] text-[#1A1A1A] dark:text-[#E8E4DE]">{download.repo_id}</code></td>
							<td class="px-3 py-1.5">
								<div><code class="text-[11px] text-[#1A1A1A] dark:text-[#E8E4DE]">{download.file_path}</code></div>
								<div class="max-w-70 truncate text-[11px] text-[#9C9690] dark:text-[#6B6560]" title={download.local_path}>{download.local_path}</div>
								<div>
									{#each download.quantizations as quantization (quantization)}
										<span class="mb-0.5 mr-1 inline-block border-l-2 border-[#C2552A] bg-[#EDEAE4] px-1.5 py-0.5 text-[10px] font-medium text-[#6B6560] dark:border-[#E07A50] dark:bg-[#2A2826] dark:text-[#9C9690]">
											{quantization}
										</span>
									{/each}
								</div>
							</td>
							<td class="px-3 py-1.5 text-right"><span class="text-[11px] text-[#9C9690] dark:text-[#6B6560]">{state.formatSize(download.size_bytes)}</span></td>
							<td class="px-3 py-1.5">
								<div class="text-[11px] text-[#9C9690] dark:text-[#6B6560]">{state.formatFingerprint(download)}</div>
								{#if download.commit_hash}
									<div class="text-[11px] text-[#9C9690] dark:text-[#6B6560]">commit {state.shortHash(download.commit_hash)}</div>
								{/if}
							</td>
							<td class="px-3 py-1.5"><span class="text-[11px] text-[#9C9690] dark:text-[#6B6560]">{state.formatTimestamp(download.last_downloaded_at)}</span></td>
							<td class="px-3 py-1.5 text-right"><span class="text-[11px] text-[#9C9690] dark:text-[#6B6560]">{download.download_count}</span></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</section>
