<script lang="ts">
	import { onMount } from 'svelte';
	import Header from '$lib/components/downloader/Header.svelte';
	import RepoCard from '$lib/components/downloader/RepoCard.svelte';
	import FilesCard from '$lib/components/downloader/FilesCard.svelte';
	import QueueCard from '$lib/components/downloader/QueueCard.svelte';
	import DownloadsCard from '$lib/components/downloader/DownloadsCard.svelte';
	import { DownloaderState } from '$lib/downloader/state.svelte';

	const state = new DownloaderState();

	onMount(() => {
		state.initializeTheme();
		return state.startPolling(2000);
	});
</script>

<svelte:head>
	<title>HF Model Downloader</title>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="mx-auto min-h-screen max-w-270 px-6 pb-16 pt-12 text-[13px] leading-normal max-sm:px-4 max-sm:pb-12 max-sm:pt-6">
	<Header {state} />
	<div class="space-y-8">
		<RepoCard {state} />
		{#if state.files.length > 0}
			<FilesCard {state} />
		{/if}
		{#if state.tasks.length > 0}
			<QueueCard {state} />
		{/if}
		{#if state.downloads.length > 0}
			<DownloadsCard {state} />
		{/if}
	</div>
</div>
