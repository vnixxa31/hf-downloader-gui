export function parseJsonBody(payload: unknown): Record<string, unknown> {
	if (typeof payload === 'object' && payload !== null) {
		return payload as Record<string, unknown>;
	}
	return {};
}

export function readString(body: Record<string, unknown>, key: string): string {
	return typeof body[key] === 'string' ? body[key] : '';
}

export function readTrimmedString(body: Record<string, unknown>, key: string): string {
	return readString(body, key).trim();
}

export function readStringArray(body: Record<string, unknown>, key: string): string[] {
	const raw = body[key];
	if (!Array.isArray(raw)) {
		return [];
	}
	return raw
		.filter((value): value is string => typeof value === 'string')
		.map((value) => value.trim())
		.filter((value) => value.length > 0);
}
