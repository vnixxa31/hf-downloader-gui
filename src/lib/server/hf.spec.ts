import { describe, expect, it } from 'vitest';
import { detectQuantizations, normalizeRepoInput } from '$lib/server/hf';

describe('normalizeRepoInput', () => {
	it('normalizes owner/name input', () => {
		expect(normalizeRepoInput('TheBloke/Llama-2-7B-GGUF')).toBe('TheBloke/Llama-2-7B-GGUF');
	});

	it('normalizes huggingface model URL', () => {
		expect(normalizeRepoInput('https://huggingface.co/TheBloke/Llama-2-7B-GGUF')).toBe(
			'TheBloke/Llama-2-7B-GGUF'
		);
	});

	it('throws for invalid repo id', () => {
		expect(() => normalizeRepoInput('invalid')).toThrow();
	});
});

describe('detectQuantizations', () => {
	it('extracts and normalizes quant tags', () => {
		expect(detectQuantizations('foo/bar/model.Q4_K_M.gguf')).toContain('Q4_K_M');
		expect(detectQuantizations('foo/bar/model.ud-q4_k_s.gguf')).toContain('UD-Q4_K_S');
	});
});
