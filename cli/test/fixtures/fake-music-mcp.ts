// A stand-in music MCP server for testing `mib brief generate` (stdio).
// generate_inline returns audio in the result; generate_async returns a task id
// that get_task resolves to a download URL on the second poll.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

/** One second of a 440 Hz tone as 16-bit mono WAV. */
function tone(freq = 440): Uint8Array<ArrayBuffer> {
	const rate = 8000, n = rate, buf = new DataView(new ArrayBuffer(44 + n * 2));
	const str = (o: number, s: string) => [...s].forEach((c, i) => buf.setUint8(o + i, c.charCodeAt(0)));
	str(0, 'RIFF'); buf.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); buf.setUint32(16, 16, true);
	buf.setUint16(20, 1, true); buf.setUint16(22, 1, true); buf.setUint32(24, rate, true); buf.setUint32(28, rate * 2, true);
	buf.setUint16(32, 2, true); buf.setUint16(34, 16, true); str(36, 'data'); buf.setUint32(40, n * 2, true);
	for (let i = 0; i < n; i++) buf.setInt16(44 + i * 2, Math.sin((2 * Math.PI * freq * i) / rate) * 8000, true);
	return new Uint8Array(buf.buffer);
}

const http = Bun.serve({
	port: 0,
	fetch: (req) => {
		const path = new URL(req.url).pathname;
		if (path.endsWith('.jpg')) return new Response('not audio', { headers: { 'content-type': 'image/jpeg' } });
		return new Response(tone(path.includes('b') ? 660 : 440), { headers: { 'content-type': 'audio/wav' } });
	}
});
const polls = new Map<string, number>();
const server = new McpServer({ name: 'fake-music', version: '0.0.1' });

server.registerTool('generate_inline', { description: 'Generate a song and return it inline', inputSchema: { prompt: z.string(), lyrics: z.string().optional() } },
	async () => ({ content: [{ type: 'audio', data: Buffer.from(tone()).toString('base64'), mimeType: 'audio/wav' }] }));

server.registerTool('generate_async', { description: 'Start a generation job', inputSchema: { prompt: z.string(), lyrics: z.string().optional(), instrumental: z.boolean() } },
	async () => {
		const id = crypto.randomUUID();
		polls.set(id, 0);
		return { content: [{ type: 'text', text: JSON.stringify({ task_id: id, status: 'queued' }) }] };
	});

server.registerTool('get_task', { description: 'Poll a job', inputSchema: { task_id: z.string() } }, async ({ task_id }) => {
	const n = (polls.get(task_id) ?? 0) + 1;
	polls.set(task_id, n);
	const base = `http://localhost:${http.port}`;
	// Like most generators: two versions of the same prompt, plus cover art.
	const body = n < 2 ? { task_id, status: 'running' } : {
		task_id, status: 'complete', model: 'fake-1.0',
		clips: [{ id: 'a', audio_url: `${base}/song-a.wav`, image_url: `${base}/cover-a.jpg` }, { id: 'b', audio_url: `${base}/song-b.wav`, image_url: `${base}/cover-b.jpg` }]
	};
	return { content: [{ type: 'text', text: JSON.stringify(body) }] };
});

await server.connect(new StdioServerTransport());
