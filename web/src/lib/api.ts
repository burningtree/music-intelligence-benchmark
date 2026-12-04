// Typed access to the Go API (/api/*). Types mirror api/internal/server.

export type Area = 'create' | 'manipulate' | 'understand' | 'interact';
export type Weights = 'open' | 'closed' | 'announced' | 'pending';

export interface Family {
	code: string;
	slug: string;
	title: string;
	area: Area;
	status: 'active' | 'preparation' | 'retired';
	phase: string;
	summary: string;
	spec: string;
	tracks: string[];
}

export interface Experiment {
	id: string;
	taskId: string;
	task: string;
	status: 'draft' | 'active' | 'closed';
	systems: string[];
	outputs: number;
	votes: number;
	question: string;
	family: string;
	familySlug: string;
}

export interface System {
	id: string;
	name: string;
	provider: string;
	weights: Weights;
	meta: Record<string, unknown>;
	/** The model this system is a variant of, and the label that tells the variant apart. */
	model: string | null;
	modelName: string | null;
	variant: string | null;
	/** The model's release date (YYYY-MM-DD), when known. */
	released?: string | null;
}

export interface Vendor {
	id: string;
	name: string;
	meta: Record<string, any>;
	models: number;
}

export interface Model {
	id: string;
	vendor: string;
	name: string;
	weights: Weights;
	meta: Record<string, any>;
	variants: System[];
}

/** Where a system stands on an experiment's latest leaderboard. */
export interface Placement {
	system: string;
	experiment: string;
	task: string;
	familySlug: string;
	row: LeaderboardRow;
}

/** Where a system stands on a family's latest leaderboard. */
export interface FamilyPlacement {
	system: string;
	code: string;
	slug: string;
	title: string;
	row: LeaderboardRow;
}

/** "YuE2-3B (Q8_0)": the model's name with the variant label in brackets, as leaderboards show it. */
export function systemLabel(s: System | undefined, fallback = ''): string {
	if (!s) return fallback;
	if (!s.modelName) return s.name;
	return s.variant ? `${s.modelName} (${s.variant})` : s.modelName;
}

/** Anchor of a variant on its model page. */
export const variantAnchor = (systemId: string) => 'v-' + systemId.replace(/[^a-z0-9]+/gi, '-');

/** The model page, scrolled to this variant. */
export function systemHref(s: System | undefined, systemId: string): string {
	return s?.model ? `/models/${s.model}#${variantAnchor(systemId)}` : `/systems/${systemId}`;
}

/** Shown wherever a system is marked `duration: requested`. */
export const FIXED_LENGTH =
	'Cannot choose its own length or ending: it is told the task’s requested length and trimmed to it. The other systems decide when their songs end.';

export interface LeaderboardRow {
	system: string;
	rank: number | null;
	rating: number | null;
	ci_low?: number;
	ci_high?: number;
	rank_low?: number;
	rank_high?: number;
	battles: number;
	wins: number;
	losses: number;
	ties: number;
	both_bad: number;
	win_rate?: number;
}

export interface Leaderboard {
	experiment: Experiment;
	computedAt: string | null;
	method: string;
	votesRated: number;
	rows: LeaderboardRow[];
	systems: Record<string, System>;
}

/** Latest family board: one ranking pooled over all experiments of a benchmark. */
export interface FamilyBoard {
	computedAt: string;
	method: string;
	votesRated: number;
	experiments: string[];
	rows: LeaderboardRow[];
	systems: Record<string, System>;
}

export interface FamilyLeaderboard {
	family: Family;
	board: FamilyBoard | null;
	experiments: { experiment: Experiment; rows: LeaderboardRow[] }[];
}

export interface Me {
	username: string;
	bio: string;
	avatarUrl: string | null;
	createdAt: string;
	votes: number;
	/** Present and true only for editors allowed to open /admin. */
	admin?: boolean;
}

/** What a service reports it actually used for one take (it may rewrite the request). */
export interface Used {
	title: string | null;
	style: string | null;
	lyrics: string | null;
	style_changed: boolean | null;
	/** true/false when lyrics were supplied; 'written' when the service wrote its own. */
	lyrics_changed: boolean | 'written' | null;
}

export interface AdminSide {
	output: string;
	system: string;
	name: string;
	take: number;
	durationS: number;
	audioUrl: string;
	model: string;
	used: Used | null;
}

export interface AdminBattle {
	id: string;
	experiment: string;
	brief: string;
	briefTitle: string;
	prompt: string;
	lyrics: string | null;
	user: string;
	createdAt: string;
	votedAt: string | null;
	/** open: dealt and still returned to its listener; skipped: Skip pressed, that pair never comes back; put_back: New battle or changed preferences, the pair may come back; abandoned: unanswered for over an hour, may come back. */
	status: 'voted' | 'skipped' | 'put_back' | 'open' | 'abandoned';
	choice: 'a' | 'b' | 'tie' | 'both_bad' | null;
	reasons: string[];
	listenA: number | null;
	listenB: number | null;
	a: AdminSide;
	b: AdminSide;
}

export interface AdminBattleLog {
	counts: { experiment: string; total: number; voted: number; open: number; skipped: number; putBack: number; abandoned: number; voters: number }[];
	battles: AdminBattle[];
	next: string | null;
}

export interface Passkey {
	id: string;
	name: string;
	createdAt: string;
	lastUsedAt: string | null;
}

export interface Battle {
	id: string;
	experiment: string;
	/** Task title (e.g. Lyrics-to-song) and its benchmark's slug, for the leaderboard link. */
	task: string;
	familySlug: string;
	brief: { title?: string; prompt?: string; lyrics?: string; language?: string; vocals?: string; genres?: string[] };
	a: { url: string; durationS: number; peaks?: number[] };
	b: { url: string; durationS: number; peaks?: number[] };
	protocol: {
		question: string;
		choices: string[];
		reasons: string[];
		/** Second required question, rated on its own (adherence to the request). */
		secondary?: { id: string; question: string; choices: string[] };
		rules: { require_listen_seconds: number };
	};
}

export interface Reveal {
	a: { id: string; name: string; weights: Weights };
	b: { id: string; name: string; weights: Weights };
}

export class ApiError extends Error {
	constructor(
		public status: number,
		public code: string,
		message: string
	) {
		super(message);
	}
}

type Fetch = typeof fetch;

/** Call the API. Pass SvelteKit's `fetch` inside load functions. */
export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}, f: Fetch = fetch): Promise<T> {
	const { json, ...rest } = init;
	const headers = new Headers(rest.headers);
	if (json !== undefined) headers.set('Content-Type', 'application/json');
	const res = await f(`/api${path}`, { ...rest, headers, body: json !== undefined ? JSON.stringify(json) : rest.body });
	if (!res.ok) {
		let code = 'error';
		let message = `Request failed (${res.status})`;
		try {
			const body = await res.json();
			code = body.code ?? code;
			message = body.error ?? message;
		} catch {
			/* not JSON */
		}
		throw new ApiError(res.status, code, message);
	}
	if (res.status === 204 || res.headers.get('content-length') === '0') return undefined as T;
	const text = await res.text();
	return (text ? JSON.parse(text) : undefined) as T;
}

export const AREA_LABEL: Record<Area, string> = {
	create: 'Create',
	manipulate: 'Manipulate',
	understand: 'Understand',
	interact: 'Interact'
};

export const WEIGHTS_LABEL: Record<Weights, string> = {
	open: 'Open weights',
	closed: 'Closed',
	announced: 'Announced',
	pending: 'Pending'
};

// ── Brief explorer ──────────────────────────────────────────────────────────

export interface BriefRelease {
	version: string;
	frozen: string | null;
	count: number;
}

export interface BriefPool {
	id: string;
	title: string;
	description: string;
	source: { url?: string; data?: string; license?: string };
	count: number;
	releases: BriefRelease[];
}

/** An experiment with the brief set it generates for. */
export interface BriefTask {
	id: string;
	title: string;
	family: string;
	familyName: string;
	familySlug: string;
	pool: string;
	release: string;
	/** Brief fields the systems receive (task.inputs.supplied). */
	supplied: string[];
}

export interface BriefExperiment {
	id: string;
	task: string;
	taskId: string;
	status: Experiment['status'];
	systems: string[];
	outputsPerBrief: number;
	pool: string;
	release: string;
	/** false: the release does not exist yet, so every brief in the pool is planned. */
	released: boolean;
	expected: number;
	takesBySystem: Record<string, number>;
}

export interface Coverage {
	expected: number;
	imported: number;
	failed: number;
	/** Systems with at least one imported take, and systems the experiment plans. */
	systems: number;
	planned: number;
}

export interface BriefSummary {
	id: string;
	pool: string;
	title: string;
	prompt: string;
	language: string;
	genres: string[];
	vocals: string;
	lyrics: boolean;
	releases: string[];
	coverage: Record<string, Coverage>;
}

export interface BriefTake {
	system: string;
	take: number;
	/** generated: made on this machine (mib's manifest), not imported yet. */
	status: 'imported' | 'generated' | 'failed';
	duration?: number;
	note?: string;
	audioUrl?: string;
	modelVersion?: string;
}

/** One take in full, for editors (GET /admin/take). */
export interface AdminTake {
	experiment: { id: string; task: string; status: string };
	brief: { id: string; title: string; prompt: string; meta: Record<string, any> };
	system?: System;
	systemId: string;
	take: number;
	status: 'imported' | 'generated' | 'failed' | 'missing';
	failure?: string;
	output?: {
		audioUrl: string;
		durationS: number;
		lufs: number | null;
		sourceSha256: string;
		audioKey: string;
		importedAt: string;
		meta: Record<string, any>;
	};
	/** mib's generation record from disk, for a take not imported yet. */
	record?: Record<string, any>;
}

/** Path of a take's editor page; the system id's slash becomes "__". */
export const takeHref = (brief: string, experiment: string, system: string, take: number) =>
	`/admin/briefs/${brief}/${experiment}/${system.replace('/', '__')}/${take}`;

export interface BriefDetail {
	brief: { id: string; pool: string; title: string; prompt: string; sha256: string; meta: Record<string, any> };
	pool: BriefPool | null;
	releases: string[];
	experiments: (BriefExperiment & { takes: BriefTake[]; listenable: boolean })[];
	systems: Record<string, System>;
}

export type CoverageState = 'complete' | 'partial' | 'failed' | 'none';

/** complete: every take imported or recorded as failed; failed: complete, with failures. */
export function coverageState(c: Coverage): CoverageState {
	if (c.imported + c.failed >= c.expected) return c.failed ? 'failed' : 'complete';
	return c.imported + c.failed > 0 ? 'partial' : 'none';
}

export const COVERAGE_LABEL: Record<CoverageState, string> = {
	complete: 'Generated',
	failed: 'Done, with failures',
	partial: 'Partly generated',
	none: 'Not generated'
};

export const LANGUAGE_LABEL: Record<string, string> = {
	en: 'English', fr: 'French', es: 'Spanish', de: 'German', cs: 'Czech', ja: 'Japanese',
	zh: 'Mandarin', pt: 'Portuguese', ru: 'Russian', ko: 'Korean', it: 'Italian', la: 'Latin'
};

export const genreLabel = (id: string) => (id.charAt(0).toUpperCase() + id.slice(1)).replaceAll('-', ' ');
