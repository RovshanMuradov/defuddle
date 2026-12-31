import { describe, test, expect } from 'vitest';
import Defuddle from '../src/index';
import { parseDocument } from './helpers';

const FILLER = 'This paragraph supplies enough article prose before the table so boilerplate truncation thresholds are exceeded during extraction. It describes experimental setup, measurements, and observations in plain detail across multiple sentences.';

describe('Content patterns table preservation', () => {
	test('does not truncate article content at a table cell labeled Comments', () => {
		const html = `<!DOCTYPE html>
<html>
<head><title>Benchmark Report</title></head>
<body>
	<main>
		<article>
			<h1>Benchmark Report</h1>
			<p>${FILLER}</p>
			<p>${FILLER}</p>
			<table>
				<thead>
					<tr><th><span>Metric</span></th><th><span>Comments</span></th></tr>
				</thead>
				<tbody>
					<tr><td><p>Latency</p></td><td><p>Measured at p95</p></td></tr>
				</tbody>
			</table>
			<h2>Conclusion</h2>
			<p>Final findings after the table must remain intact in extracted output.</p>
		</article>
	</main>
</body>
</html>`;

		const result = new Defuddle(parseDocument(html, 'https://example.com/report'), {
			url: 'https://example.com/report',
		}).parse();

		expect(result.content).toContain('Measured at p95');
		expect(result.content).toContain('Conclusion');
		expect(result.content).toContain('Final findings after the table must remain intact');
	});

	test('keeps a short table immediately before the first heading', () => {
		const html = `<!DOCTYPE html>
<html>
<head><title>Release Notes</title></head>
<body>
	<main>
		<article>
			<table>
				<tbody>
					<tr><td>Version</td><td>2</td></tr>
				</tbody>
			</table>
			<h1>Release Notes</h1>
			<p>${FILLER}</p>
			<p>${FILLER}</p>
			<p>${FILLER}</p>
			<p>${FILLER}</p>
			<p>${FILLER}</p>
			<p>${FILLER}</p>
		</article>
	</main>
</body>
</html>`;

		const result = new Defuddle(parseDocument(html, 'https://example.com/notes'), {
			url: 'https://example.com/notes',
		}).parse();

		expect(result.content).toContain('<table>');
		expect(result.content).toContain('Version');
	});
});
