/**
 * Judge preferences for which battles are dealt. Kept in this browser only.
 *
 * To add a one-of-several control: add its field to BattlePrefs and DEFAULT_PREFS,
 * describe it in PREF_GROUPS (the panel draws it from there) and say in toRequest
 * how it reaches POST /api/battles, which must understand it. Categories are a
 * a choice of All or one of the tasks (text-to-song, instrumental…) collecting votes now.
 */

export interface BattlePrefs {
	/** Every system, or only battles between two open-weight systems. */
	weights: 'all' | 'open';
	/** The one task to deal from; empty is every category, mixed together. */
	tasks: string[];
}

export const DEFAULT_PREFS: BattlePrefs = { weights: 'all', tasks: [] };

/** A category a judge can pick: a task with an experiment collecting votes. */
export interface Category {
	id: string;
	title: string;
}

export interface PrefGroup<K extends 'weights' = 'weights'> {
	key: K;
	label: string;
	options: { value: BattlePrefs[K]; label: string; title?: string }[];
}

export const PREF_GROUPS: PrefGroup[] = [
	{
		key: 'weights',
		label: 'Systems',
		options: [
			{ value: 'all', label: 'All', title: 'Battles between any systems in the benchmark' },
			{ value: 'open', label: 'Open weights', title: 'Only battles where both systems have open weights' }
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
		if (Array.isArray(saved.tasks)) prefs.tasks = saved.tasks.filter((t): t is string => typeof t === 'string');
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

/** The chosen category if it is still live, else none: every category. Older saves with several fall back to all. */
export function liveTasks(prefs: BattlePrefs, categories: Category[]): string[] {
	const live = prefs.tasks.filter((t) => categories.some((c) => c.id === t));
	return live.length === 1 ? live : [];
}

export const isDefault = (prefs: BattlePrefs, categories: Category[] = []) =>
	PREF_GROUPS.every((g) => prefs[g.key] === DEFAULT_PREFS[g.key]) && liveTasks(prefs, categories).length === 0;

/** The part of the POST /api/battles body that the preferences decide. */
export function toRequest(prefs: BattlePrefs, categories: Category[] = []): Record<string, unknown> {
	const tasks = liveTasks(prefs, categories);
	return { ...(prefs.weights === 'open' ? { weights: 'open' } : {}), ...(tasks.length ? { tasks } : {}) };
}
