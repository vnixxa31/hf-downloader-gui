import { json } from '@sveltejs/kit';
import { downloadQueueService } from '$lib/server/download-queue';
import { parseJsonBody, readStringArray, readTrimmedString } from '$lib/server/request';

export async function POST({ request }) {
	let payload: unknown;
	try {
		payload = await request.json();
	} catch {
		return json({ detail: 'Invalid JSON payload.' }, { status: 400 });
	}

	const body = parseJsonBody(payload);
	const repoId = readTrimmedString(body, 'repo_id');
	const token = readTrimmedString(body, 'token');
	const files = readStringArray(body, 'files');

	if (!repoId) {
		return json({ detail: 'repo_id is required.' }, { status: 400 });
	}
	if (files.length === 0) {
		return json({ detail: 'At least one file must be selected.' }, { status: 400 });
	}

	const created = downloadQueueService.addTasks({
		repoId,
		files,
		token: token || undefined
	});

	return json({ created, queued_count: created.length });
}
