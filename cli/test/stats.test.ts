import { expect, test } from 'bun:test';
import { load } from '../src/declarations.ts';
import { type Battle, rate } from '../src/stats.ts';

const rep = (n: number, b: Battle) => Array.from({ length: n }, () => b);

test('stronger system ranks first', () => {
	const battles = [...rep(30, { a: 'x', b: 'y', choice: 'a' }), ...rep(10, { a: 'x', b: 'y', choice: 'b' }), ...rep(25, { a: 'y', b: 'z', choice: 'a' }), ...rep(15, { a: 'y', b: 'z', choice: 'b' })];
	const rows = rate(['x', 'y', 'z'], battles, { bootstrap: 50 });
	expect(rows.map((r) => r.system)).toEqual(['x', 'y', 'z']);
	expect(rows[0].ci_low!).toBeLessThan(rows[0].rating!);
	expect(rows[0].rating!).toBeLessThan(rows[0].ci_high!);
	expect(rows[0].battles).toBe(40);
});

test('unrated systems have no rating', () => {
	const rows = rate(['x', 'y', 'z'], [{ a: 'x', b: 'y', choice: 'tie' }], { bootstrap: 10 });
	expect(rows.find((r) => r.system === 'z')!.rating).toBeNull();
});

test('balance weights tasks equally', () => {
	// Task "big" has 90 votes for x over y; task "small" has 10 votes for y over x.
	const battles = [...rep(90, { a: 'x', b: 'y', choice: 'a', stratum: 'big' }), ...rep(10, { a: 'x', b: 'y', choice: 'b', stratum: 'small' })];
	const by = (rows: ReturnType<typeof rate>) => Object.fromEntries(rows.map((r) => [r.system, r.rating!]));
	const raw = by(rate(['x', 'y'], battles, { bootstrap: 20 }));
	const bal = by(rate(['x', 'y'], battles, { bootstrap: 20, balance: true }));
	expect(raw.x).toBeGreaterThan(raw.y + 200);
	expect(Math.abs(bal.x - bal.y)).toBeLessThan(1);
});

test('benchmark/ validates', () => {
	expect(load().errors).toEqual([]);
});
