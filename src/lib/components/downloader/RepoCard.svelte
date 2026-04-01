<script lang="ts">
	import type { DownloaderState } from '$lib/downloader/state.svelte';

	let { state }: { state: DownloaderState } = $props();
</script>

<section class="border border-[#D4D0C8] bg-white p-5 dark:border-[#3A3734] dark:bg-[#1E1D1B]">
	<div class="flex flex-wrap gap-2 max-sm:flex-col">
		<input
			bind:value={state.repoInput}
			onkeydown={(event) => event.key === 'Enter' && void state.loadFiles()}
			type="text"
			placeholder="owner/model or full HF URL"
			class="min-w-50 flex-1 border border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-[13px] text-[#1A1A1A] outline-none placeholder:text-[#9C9690] focus:border-[#C2552A] focus:ring-2 focus:ring-[#C2552A59] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#E8E4DE] dark:placeholder:text-[#6B6560] dark:focus:border-[#E07A50] dark:focus:ring-[#E07A504D]"
		/>
		<input
			bind:value={state.tokenInput}
			type="password"
			placeholder="HF token (optional)"
			class="w-50 border border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-[13px] text-[#1A1A1A] outline-none placeholder:text-[#9C9690] focus:border-[#C2552A] focus:ring-2 focus:ring-[#C2552A59] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#E8E4DE] dark:placeholder:text-[#6B6560] dark:focus:border-[#E07A50] dark:focus:ring-[#E07A504D] max-sm:w-full"
		/>
		<button
			type="button"
			onclick={() => void state.loadFiles()}
			disabled={state.loading}
			class="inline-flex items-center gap-1.5 border border-[#C2552A] bg-[#C2552A] px-4 py-2 text-xs font-medium text-white transition hover:border-[#A8461F] hover:bg-[#A8461F] disabled:cursor-not-allowed disabled:opacity-40"
		>
			{#if state.loading}
				<span class="inline-flex items-center gap-1.5">
					<span class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-transparent border-r-current border-t-current"></span>
					Loading
				</span>
			{:else}
				<span>Load Files</span>
			{/if}
		</button>
	</div>
	<p class={['mt-3 text-[11px] text-[#9C9690] dark:text-[#6B6560]', state.error && 'text-[#C22D2D]']}>
		{state.statusMsg}
	</p>
</section>
