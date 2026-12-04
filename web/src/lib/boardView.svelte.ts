// Whether leaderboards list every model or one row per model family. One
// choice for every table on the page, remembered in this browser. Pages render
// with models first; the saved choice is applied once the page is running.
const KEY = 'mib.boardView';
export type BoardView = 'models' | 'families';

export const boardView = $state<{ value: BoardView }>({ value: 'models' });

let restored = false;
export function restoreBoardView() {
	if (restored || typeof localStorage === 'undefined') return;
	restored = true;
	if (localStorage.getItem(KEY) === 'families') boardView.value = 'families';
}

export function setBoardView(v: BoardView) {
	boardView.value = v;
	if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, v);
}
