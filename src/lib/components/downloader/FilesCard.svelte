<script lang="ts">
	import { tick } from 'svelte';
	import type { DownloaderState } from '$lib/downloader/state.svelte';

	let { state }: { state: DownloaderState } = $props();
	let tableScroll: HTMLDivElement | null = null;

	$effect(() => {
		const targetPath = state.lastScrolledFilePath;
		if (!targetPath || !tableScroll) {
			return;
		}

		void tick().then(() => {
			const selector = `[data-file-path="${CSS.escape(targetPath)}"]`;
			const row = tableScroll?.querySelector<HTMLElement>(selector);
			row?.scrollIntoView({ block: 'center', behavior: 'smooth' });
		});
	});
</script>

<section class="border border-[#D4D0C8] bg-white p-5 dark:border-[#3A3734] dark:bg-[#1E1D1B]">
	<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
		<h2 class="font-['Instrument_Serif'] text-[20px] leading-[1.3] tracking-[-0.01em]">
			Files
			<span class="ml-1 font-['IBM_Plex_Mono'] text-sm text-[#9C9690] dark:text-[#6B6560]">
				({state.filteredFiles.length}/{state.files.length})
			</span>
		</h2>
		<span class="text-[11px] text-[#9C9690] dark:text-[#6B6560]">
			{state.selectedCount} selected - {state.formatSize(state.selectedSize)}
		</span>
	</div>

	<div class="mb-3 flex flex-wrap items-center gap-2">
		<div class="relative min-w-50 flex-1">
			<svg
				class="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9C9690] dark:text-[#6B6560]"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<circle cx="11" cy="11" r="8"></circle>
				<line x1="21" y1="21" x2="16.65" y2="16.65"></line>
			</svg>
			<input
				bind:value={state.searchQuery}
				type="text"
				placeholder="Filter filenames..."
				class="w-full border border-[#D4D0C8] bg-[#EDEAE4] py-2 pl-8 pr-3 text-[13px] text-[#1A1A1A] outline-none placeholder:text-[#9C9690] focus:border-[#C2552A] focus:ring-2 focus:ring-[#C2552A59] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#E8E4DE] dark:placeholder:text-[#6B6560] dark:focus:border-[#E07A50] dark:focus:ring-[#E07A504D]"
			/>
		</div>
		<div class="flex flex-wrap gap-1.5">
			<button
				type="button"
				onclick={() => state.toggleDownloadFilter('downloaded')}
				class={[
					'border px-3 py-2 text-xs transition',
					state.downloadFilter === 'downloaded'
						? 'border-[#C2552A] bg-[#F3E4DD] text-[#C2552A] dark:bg-[#3A2A24] dark:text-[#E07A50]'
						: 'border-[#D4D0C8] text-[#6B6560] hover:border-[#B8B3AA] hover:text-[#1A1A1A] dark:border-[#3A3734] dark:text-[#9C9690] dark:hover:border-[#4A4744] dark:hover:text-[#E8E4DE]'
				]}
			>
				Downloaded
			</button>
			<button
				type="button"
				onclick={() => state.toggleDownloadFilter('not_downloaded')}
				class={[
					'border px-3 py-2 text-xs transition',
					state.downloadFilter === 'not_downloaded'
						? 'border-[#C2552A] bg-[#F3E4DD] text-[#C2552A] dark:bg-[#3A2A24] dark:text-[#E07A50]'
						: 'border-[#D4D0C8] text-[#6B6560] hover:border-[#B8B3AA] hover:text-[#1A1A1A] dark:border-[#3A3734] dark:text-[#9C9690] dark:hover:border-[#4A4744] dark:hover:text-[#E8E4DE]'
				]}
			>
				Not Downloaded
			</button>
			<button
				type="button"
				onclick={() => state.selectVisible()}
				class="border border-[#D4D0C8] px-3 py-2 text-xs text-[#6B6560] transition hover:border-[#B8B3AA] hover:text-[#1A1A1A] dark:border-[#3A3734] dark:text-[#9C9690] dark:hover:border-[#4A4744] dark:hover:text-[#E8E4DE]"
			>
				Select Visible
			</button>
			<button
				type="button"
				onclick={() => state.clearSelection()}
				class="border border-[#D4D0C8] px-3 py-2 text-xs text-[#6B6560] transition hover:border-[#B8B3AA] hover:text-[#1A1A1A] dark:border-[#3A3734] dark:text-[#9C9690] dark:hover:border-[#4A4744] dark:hover:text-[#E8E4DE]"
			>
				Clear
			</button>
		</div>
	</div>

	{#if state.quantTags.length > 0}
		<div class="mb-3 flex flex-wrap gap-1.5">
			{#each state.quantTags as quantization (quantization)}
				<button
					type="button"
					onclick={() => state.toggleQuant(quantization)}
					class={[
						'border px-2.5 py-1 text-[11px] font-medium transition',
						state.activeQuant === quantization
							? 'border-[#C2552A] bg-[#C2552A] text-white dark:border-[#E07A50] dark:bg-[#E07A50]'
							: 'border-[#D4D0C8] text-[#6B6560] hover:border-[#B8B3AA] hover:text-[#1A1A1A] dark:border-[#3A3734] dark:text-[#9C9690] dark:hover:border-[#4A4744] dark:hover:text-[#E8E4DE]'
					]}
				>
					{quantization}
				</button>
			{/each}
		</div>
	{/if}

	<div class="overflow-hidden border border-[#D4D0C8] dark:border-[#3A3734]">
		<div bind:this={tableScroll} class="max-h-105 overflow-auto">
			<table class="w-full border-collapse text-xs">
				<thead class="sticky top-0 z-10">
					<tr>
						<th class="w-9 border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">
							<input
								type="checkbox"
								checked={state.allVisibleSelected}
								onchange={(event) =>
									state.toggleAll((event.currentTarget as HTMLInputElement).checked)}
							/>
						</th>
						<th class="border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">File</th>
						<th class="w-25 border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-right text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">Size</th>
						<th class="w-35 border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">Quant</th>
					</tr>
				</thead>
				<tbody>
					{#each state.filteredFiles as file (file.path)}
						<tr
							class={[
								'cursor-pointer border-b border-[#D4D0C8] transition hover:bg-[#EDEAE4] dark:border-[#3A3734] dark:hover:bg-[#2A2826]',
								state.lastScrolledFilePath === file.path && 'bg-[#F3E4DD] dark:bg-[#3A2A24]'
							]}
							data-file-path={file.path}
							onclick={() => (file.selected = !file.selected)}
						>
							<td class="px-3 py-1.5" onclick={(event) => event.stopPropagation()}>
								<input type="checkbox" bind:checked={file.selected} />
							</td>
							<td class="px-3 py-1.5 align-middle">
								<div class="flex min-w-0 items-center gap-2">
									<code class="text-[11px] text-[#1A1A1A] dark:text-[#E8E4DE]">{file.path}</code>
									{#if state.currentRepoDownloadsByPath[file.path]}
										<span class="whitespace-nowrap border border-[#16783A] bg-[#EDEAE4] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.05em] text-[#16783A] dark:bg-[#2A2826]">
											downloaded
										</span>
									{/if}
								</div>
								{#if state.currentRepoDownloadsByPath[file.path]}
									<div class="mt-0.5 text-[11px] text-[#9C9690] dark:text-[#6B6560]">
										{state.downloadStatusText(state.currentRepoDownloadsByPath[file.path])}
									</div>
								{/if}
							</td>
							<td class="px-3 py-1.5 text-right">
								<span class="text-[11px] text-[#9C9690] dark:text-[#6B6560]">{state.formatSize(file.size)}</span>
							</td>
							<td class="px-3 py-1.5">
								{#each file.quantizations as quantization (quantization)}
									<span class="mb-0.5 mr-1 inline-block border-l-2 border-[#C2552A] bg-[#EDEAE4] px-1.5 py-0.5 text-[10px] font-medium text-[#6B6560] dark:border-[#E07A50] dark:bg-[#2A2826] dark:text-[#9C9690]">
										{quantization}
									</span>
								{/each}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>

	<div class="mt-4 flex items-center justify-between">
		<button
			type="button"
			onclick={() => void state.addToQueue()}
			disabled={state.selectedCount === 0}
			class="inline-flex items-center gap-1.5 border border-[#C2552A] bg-[#C2552A] px-4 py-2 text-xs font-medium text-white transition hover:border-[#A8461F] hover:bg-[#A8461F] disabled:cursor-not-allowed disabled:opacity-40"
		>
			Add {state.selectedCount} file(s) to queue
		</button>
	</div>
</section>
