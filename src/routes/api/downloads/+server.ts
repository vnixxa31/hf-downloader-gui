import { json } from '@sveltejs/kit';
import { listTrackedDownloads } from '$lib/server/download-tracker';

export async function GET() {
	return json({ downloads: await listTrackedDownloads() });
}
