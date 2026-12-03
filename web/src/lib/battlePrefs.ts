/**
 * Listener preferences for which battles are dealt. Kept in this browser only.
 *
 * To add a control: add its field to BattlePrefs and DEFAULT_PREFS, describe it
 * in PREF_GROUPS (the panel draws it from there) and say in toRequest how it
 * reaches POST /api/battles, which must understand it.
 */

export interface BattlePrefs {
	/** Every system, or only battles between two open-weight systems. */
	weights: 'all' | 'open';
}

export const DEFAULT_PREFS: BattlePrefs = { weights: 'all' };

export interface PrefGroup<K extends keyof BattlePrefs = keyof BattlePrefs> {
	key: K;
	label: string;
	options: { value: BattlePrefs[K]; label: string; title?: string }[];
}

export const PREF_GROUPS: PrefGroup[] = [
	{
		key: 'weights',
		label: 'Systems',
		options: [
			{ value: 'all', label: 'Everything', title: 'Battles between any systems in the benchmark' },
			{ value: 'open', label: 'Only open-weights', title: 'Only battles where both systems have open weights' }
		]
	}
];

const KEY = 'mib-battle-prefs';

/** Saved preferences, each checked against its options; anything unknown falls back to the default. */
export function loadPrefs(): BattlePrefs {
	const prefs = { ...DEFAULT_PREFS };
	try {
		const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, unknown>;
		for (const g of PREF_GROUPS) {
			const v = saved[g.key];
			if (g.options.some((o) => o.value === v)) (prefs as Record<string, unknown>)[g.key] = v;
		}
	} catch {
		/* private window or bad JSON: defaults */
	}
	return prefs;
}

export function savePrefs(prefs: BattlePrefs) {
	try {
		localStorage.setItem(KEY, JSON.stringify(prefs));
	} catch {
		/* private window: it just isn't remembered */
	}
}

export const isDefault = (prefs: BattlePrefs) => PREF_GROUPS.every((g) => prefs[g.key] === DEFAULT_PREFS[g.key]);

/** The part of the POST /api/battles body that the preferences decide. */
export function toRequest(prefs: BattlePrefs): Record<string, unknown> {
	return prefs.weights === 'open' ? { weights: 'open' } : {};
}
