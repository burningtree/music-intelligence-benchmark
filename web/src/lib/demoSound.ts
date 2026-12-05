/**
 * Small sound examples made in the browser for music terms that are about time
 * or pitch rather than an instrument: a click at a tempo, a time signature
 * counted with accents, a key's scale and home chord. Nothing is fetched.
 */

export type Demo =
	/** Clicks at bpm, accented on the first beat of each group (7/8 as 2+2+3); bars times through. */
	| { kind: 'click'; bpm: number; groups: number[]; bars: number }
	/** The scale up from the root (semitones above C) and its home chord. */
	| { kind: 'key'; root: number; minor: boolean };

const MAJOR = [0, 2, 4, 5, 7, 9, 11, 12];
const MINOR = [0, 2, 3, 5, 7, 8, 10, 12];

/** Plays a demo; returns a function that stops it, and calls ended when it finishes. */
export function playDemo(d: Demo, ended: () => void): () => void {
	const ctx = new AudioContext();
	const out = ctx.createGain();
	out.gain.value = 0.5;
	out.connect(ctx.destination);
	const t0 = ctx.currentTime + 0.08;
	let end = t0;

	const note = (freq: number, at: number, len: number, vol: number, type: OscillatorType = 'triangle') => {
		const o = ctx.createOscillator();
		const g = ctx.createGain();
		o.type = type;
		o.frequency.value = freq;
		g.gain.setValueAtTime(0, at);
		g.gain.linearRampToValueAtTime(vol, at + 0.005);
		g.gain.exponentialRampToValueAtTime(0.0001, at + len);
		o.connect(g).connect(out);
		o.start(at);
		o.stop(at + len + 0.02);
		end = Math.max(end, at + len);
	};

	if (d.kind === 'click') {
		const beat = 60 / d.bpm;
		let at = t0;
		for (let bar = 0; bar < d.bars; bar++)
			d.groups.forEach((n, gi) => {
				for (let i = 0; i < n; i++) {
					// Bar start: high and loud; each group's start: middle; the rest: soft.
					const [f, v] = i === 0 && gi === 0 ? [1760, 0.9] : i === 0 ? [1320, 0.55] : [880, 0.25];
					note(f, at, 0.05, v, 'square');
					at += beat;
				}
			});
	} else {
		const hz = (semi: number) => 261.63 * 2 ** ((semi + (d.root > 4 ? d.root - 12 : d.root)) / 12);
		const scale = d.minor ? MINOR : MAJOR;
		scale.forEach((s, i) => note(hz(s), t0 + i * 0.28, 0.5, 0.35));
		const chordAt = t0 + scale.length * 0.28 + 0.25;
		for (const s of [0, d.minor ? 3 : 4, 7, 12]) note(hz(s), chordAt, 1.8, 0.22);
	}

	const timer = setTimeout(stop, (end - ctx.currentTime + 0.3) * 1000);
	let stopped = false;
	function stop() {
		if (stopped) return;
		stopped = true;
		clearTimeout(timer);
		ctx.close().catch(() => {});
		ended();
	}
	return stop;
}
