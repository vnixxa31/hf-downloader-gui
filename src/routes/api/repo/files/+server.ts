import { json } from '@sveltejs/kit';
import { getRepoFileEntries, normalizeRepoInput } from '$lib/server/hf';
import { parseJsonBody, readString, readTrimmedString } from '$lib/server/request';

export async function POST({ request }) {
	let payload: unknown;
	try {
		payload = await request.json();
	} catch {
		return json({ detail: 'Invalid JSON payload.' }, { status: 400 });
	}

	const body = parseJsonBody(payload);
	const repoInput = readString(body, 'repo_input');
	const token = readTrimmedString(body, 'token');

	let repoId: string;
	try {
		repoId = normalizeRepoInput(repoInput);
	} catch (error: unknown) {
		const detail = error instanceof Error ? error.message : 'Invalid repository input.';
		return json({ detail }, { status: 400 });
	}

	try {
		const files = await getRepoFileEntries(repoId, token || undefined);
		return json({ repo_id: repoId, files });
	} catch (error: unknown) {
		const detail =
			error instanceof Error ? `Failed to read repo: ${error.message}` : 'Failed to read repo.';
		return json({ detail }, { status: 400 });
	}
}
