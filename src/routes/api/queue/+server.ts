import { json } from '@sveltejs/kit';
import { downloadQueueService } from '$lib/server/download-queue';

export async function GET() {
	return json({ tasks: downloadQueueService.listTasks() });
}
