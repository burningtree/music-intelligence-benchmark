import { expect, test } from 'bun:test';
import { load } from '../src/declarations.ts';

// Ratings are tested in Go (api/internal/ratings).
test('benchmark/ validates', () => {
	expect(load().errors).toEqual([]);
});
