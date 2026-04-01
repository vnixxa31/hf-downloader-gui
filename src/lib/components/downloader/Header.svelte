<script lang="ts">
	import type { DownloaderState } from '$lib/downloader/state.svelte';

	let { state }: { state: DownloaderState } = $props();
</script>

<header class="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#D4D0C8] pb-5 dark:border-[#3A3734] max-sm:mb-6">
	<div>
		<h1 class="font-['Instrument_Serif'] text-[32px] leading-[1.15] tracking-[-0.01em] max-sm:text-[26px]">
			HF Model Downloader
		</h1>
		<p class="mt-1.5 text-xs text-[#6B6560] dark:text-[#9C9690]">
			Browse repos. Select quantizations. Queue downloads.
		</p>
	</div>
	<div class="flex items-center gap-3">
		<span class="inline-flex items-center gap-1.5 text-[11px] text-[#9C9690] dark:text-[#6B6560]">
			<span
				class={[
					'h-1.5 w-1.5 rounded-full bg-[#9C9690] dark:bg-[#6B6560]',
					state.polling && 'animate-pulse bg-[#16783A]'
				]}
			></span>
			<span>{state.polling ? 'polling' : 'idle'}</span>
		</span>
		<button
			type="button"
			onclick={() => state.toggleTheme()}
			title={state.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
			class="grid h-8 w-8 place-items-center border border-[#D4D0C8] bg-white text-[#6B6560] transition hover:border-[#B8B3AA] hover:text-[#1A1A1A] dark:border-[#3A3734] dark:bg-[#1E1D1B] dark:text-[#9C9690] dark:hover:border-[#4A4744] dark:hover:text-[#E8E4DE]"
		>
			{#if state.darkMode}
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-4 w-4"
				>
					<circle cx="12" cy="12" r="5"></circle>
					<line x1="12" y1="1" x2="12" y2="3"></line>
					<line x1="12" y1="21" x2="12" y2="23"></line>
					<line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
					<line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
					<line x1="1" y1="12" x2="3" y2="12"></line>
					<line x1="21" y1="12" x2="23" y2="12"></line>
					<line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
					<line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
				</svg>
			{:else}
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-4 w-4"
				>
					<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
				</svg>
			{/if}
		</button>
	</div>
</header>
