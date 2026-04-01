import { listFiles, type RepoId } from '@huggingface/hub';

const QUANT_PATTERNS = [
	/\b(UD-Q\d+[_A-Z0-9]*)\b/gi,
	/\b(IQ\d+[_A-Z0-9]*)\b/gi,
	/\b((?<!UD-)Q\d+(?:_\d+)?[_A-Z0-9]*)\b/gi,
	/\b(FP16|FP32|BF16|F16|F32|INT8|INT4|8BIT|4BIT)\b/gi
] as const;

export interface RepoFileEntry {
	path: string;
	size: number;
	quantizations: string[];
}

export function normalizeRepoInput(repoInput: string): string {
	const value = repoInput.trim();
	if (!value) {
		throw new Error('Repository input cannot be empty.');
	}

	if (value.includes('huggingface.co') || value.includes('hf.co')) {
		const parsed = new URL(value.includes('://') ? value : `https://${value}`);
		const path = parsed.pathname.replace(/^\/+|\/+$/g, '');
		let parts = path.split('/').filter(Boolean);
		if (parts.length === 0) {
			throw new Error('Could not parse repository from URL.');
		}

		if (['models', 'spaces', 'datasets'].includes(parts[0] ?? '') && parts.length >= 3) {
			parts = parts.slice(1, 3);
		} else {
			const blobIdx = parts.indexOf('blob');
			const treeIdx = parts.indexOf('tree');
			if (blobIdx > -1) {
				parts = parts.slice(0, blobIdx);
			} else if (treeIdx > -1) {
				parts = parts.slice(0, treeIdx);
			} else if (parts.length > 2) {
				parts = parts.slice(0, 2);
			}
		}

		if (parts.length < 2) {
			throw new Error('Repository URL must include owner and repository name.');
		}

		return `${parts[0]}/${parts[1]}`;
	}

	const plainParts = value.split('/').filter(Boolean);
	if (plainParts.length !== 2) {
		throw new Error("Repository ID must be in the form 'owner/name'.");
	}

	return `${plainParts[0]}/${plainParts[1]}`;
}

export function detectQuantizations(filePath: string): string[] {
	const found = new Set<string>();
	for (const pattern of QUANT_PATTERNS) {
		for (const match of filePath.matchAll(pattern)) {
			const value = match[1];
			if (value) {
				found.add(value.toUpperCase());
			}
		}
	}

	return [...found].sort();
}

export async function getRepoFileEntries(
	repoId: string,
	token?: string | null
): Promise<RepoFileEntry[]> {
	const repo: RepoId = { type: 'model', name: repoId };
	const auth = token ? { accessToken: token } : {};
	const entries: RepoFileEntry[] = [];

	for await (const file of listFiles({ repo, recursive: true, ...auth })) {
		if (file.type !== 'file') {
			continue;
		}
		entries.push({
			path: file.path,
			size: file.size,
			quantizations: detectQuantizations(file.path)
		});
	}

	entries.sort((a, b) => a.path.localeCompare(b.path));
	return entries;
}
