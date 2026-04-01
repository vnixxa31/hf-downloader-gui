<script lang="ts">
	import type { DownloaderState } from '$lib/downloader/state.svelte';

	let { state }: { state: DownloaderState } = $props();
</script>

<section class="border border-[#D4D0C8] bg-white p-5 dark:border-[#3A3734] dark:bg-[#1E1D1B]">
	<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
		<h2 class="font-['Instrument_Serif'] text-[20px] leading-[1.3] tracking-[-0.01em]">Download Queue</h2>
		<span class="text-[11px] text-[#9C9690] dark:text-[#6B6560]">{state.tasks.length} task(s)</span>
	</div>
	<div class="overflow-hidden border border-[#D4D0C8] dark:border-[#3A3734]">
		<div class="max-h-80 overflow-auto">
			<table class="w-full border-collapse text-xs">
				<thead class="sticky top-0 z-10">
					<tr>
						<th class="w-20 border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">Task</th>
						<th class="border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">Repo</th>
						<th class="border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">File</th>
						<th class="w-30 border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">Status</th>
						<th class="border-b border-[#D4D0C8] bg-[#EDEAE4] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9C9690] dark:border-[#3A3734] dark:bg-[#2A2826] dark:text-[#6B6560]">Message</th>
					</tr>
				</thead>
				<tbody>
					{#each state.tasks as task (task.task_id)}
						<tr class="border-b border-[#D4D0C8] dark:border-[#3A3734]">
							<td class="px-3 py-1.5"><code class="text-[11px] text-[#9C9690] dark:text-[#6B6560]">{task.task_id.slice(0, 8)}</code></td>
							<td class="px-3 py-1.5"><code class="text-[11px] text-[#1A1A1A] dark:text-[#E8E4DE]">{task.repo_id}</code></td>
							<td class="px-3 py-1.5"><code class="text-[11px] text-[#1A1A1A] dark:text-[#E8E4DE]">{task.file_path}</code></td>
							<td class="px-3 py-1.5">
								<span class={[
									'inline-flex items-center gap-1.5 text-[11px]',
									task.status === 'queued' && 'text-[#B8860B]',
									task.status === 'downloading' && 'text-[#2563EB]',
									task.status === 'completed' && 'text-[#16783A]',
									task.status === 'failed' && 'text-[#C22D2D]'
								]}>
									<span class={[
										'h-1.5 w-1.5 rounded-full',
										task.status === 'queued' && 'bg-[#B8860B]',
										task.status === 'downloading' && 'animate-pulse bg-[#2563EB]',
										task.status === 'completed' && 'bg-[#16783A]',
										task.status === 'failed' && 'bg-[#C22D2D]'
									]}></span>
									<span>{task.status}</span>
								</span>
							</td>
							<td class="px-3 py-1.5"><span class="block max-w-70 truncate text-[11px] text-[#9C9690] dark:text-[#6B6560]">{task.message || ''}</span></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</section>
