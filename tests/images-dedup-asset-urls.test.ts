import { describe, test, expect } from 'vitest';
import Defuddle from '../src/index';
import { parseDocument } from './helpers';

const PROSE = 'This technical report compares multiple diagrams rendered side by side using shared labels and query-addressed asset endpoints so extraction must inspect asset URLs before collapsing images.';

describe('Image deduplication asset URL matching', () => {
	test('keeps adjacent images with the same alt text when their asset URLs differ', () => {
		const html = `<!DOCTYPE html>
<html>
<head><title>Two Diagrams</title></head>
<body>
	<article>
		<h1>Two Diagrams</h1>
		<p>${PROSE}</p>
		<div>
			<img src="https://example.com/diagrams/overview-a.svg" alt="Diagram">
			<img src="https://example.com/diagrams/overview-b.svg" alt="Diagram">
		</div>
		<div>
			<img src="https://example.com/media/photo.jpg?id=1" alt="Photo">
			<img src="https://example.com/media/photo.jpg?id=2" alt="Photo">
		</div>
	</article>
</body>
</html>`;

		const result = new Defuddle(parseDocument(html, 'https://example.com/diagrams'), {
			url: 'https://example.com/diagrams',
		}).parse();

		expect(result.content).toContain('overview-a.svg');
		expect(result.content).toContain('overview-b.svg');
		expect(result.content).toContain('photo.jpg?id=1');
		expect(result.content).toContain('photo.jpg?id=2');
	});

	test('collapses adjacent size variants of the same image asset', () => {
		const html = `<!DOCTYPE html>
<html>
<head><title>Size Variants</title></head>
<body>
	<article>
		<h1>Size Variants</h1>
		<p>${PROSE}</p>
		<div>
			<img src="https://example.com/media/hero.jpg?w=400" alt="Hero">
			<img src="https://example.com/media/hero.jpg?w=1200" alt="Hero">
		</div>
	</article>
</body>
</html>`;

		const result = new Defuddle(parseDocument(html, 'https://example.com/variants'), {
			url: 'https://example.com/variants',
		}).parse();

		expect(result.content).not.toContain('w=400');
		expect(result.content).toContain('w=1200');
	});

	test('keeps distinct query-addressed image beside a linked thumbnail', () => {
		const html = `<!DOCTYPE html>
<html>
<head><title>Query Lightbox</title></head>
<body>
	<article>
		<h1>Query Lightbox</h1>
		<p>${PROSE}</p>
		<div>
			<a href="https://example.com/asset?id=1"><img src="https://example.com/thumb?id=1" alt="First"></a>
			<img src="https://example.com/asset?id=2" alt="Second">
		</div>
	</article>
</body>
</html>`;

		const result = new Defuddle(parseDocument(html, 'https://example.com/lightbox'), {
			url: 'https://example.com/lightbox',
		}).parse();

		expect(result.content).toContain('asset?id=2');
	});
});
