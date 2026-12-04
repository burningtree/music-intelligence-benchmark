// Achievements just earned, waiting for the XP meter: it names them in the
// burst that shows the XP they brought (see XpMeter.svelte).
import type { Achievement } from '#lib/api.ts';

export const unlocked = $state<{ list: Achievement[] }>({ list: [] });

export function announce(list: Achievement[] | undefined) {
	if (list?.length) unlocked.list = [...unlocked.list, ...list];
}

/** Take what has been announced so far. */
export function take(): Achievement[] {
	const out = unlocked.list;
	unlocked.list = [];
	return out;
}
