import { describe, expect, it } from 'vitest';
import { renderMarkdownHtml } from './markdown';

describe('renderMarkdownHtml (GUI renderer)', () => {
  it('renders real HTML', () => {
    const output = renderMarkdownHtml('# About');
    expect(output).toContain('<h1>About</h1>');
  });

  it('renders links that open in a new tab', () => {
    const output = renderMarkdownHtml(
      '[LinkedIn](https://www.linkedin.com/in/ronniechong/)',
    );
    expect(output).toContain(
      '<a href="https://www.linkedin.com/in/ronniechong/" target="_blank" rel="noopener noreferrer">LinkedIn</a>',
    );
  });

  it('renders plain paragraphs', () => {
    expect(renderMarkdownHtml('Hello world')).toContain('<p>Hello world</p>');
  });

  it('does not leak ANSI terminal escapes', () => {
    expect(renderMarkdownHtml('**bold**')).not.toContain('\x1b');
  });

  describe('link sanitization', () => {
    it('passes through safe URL schemes (http, https)', () => {
      const output = renderMarkdownHtml(
        '[GitHub](https://github.com/ronniechong)',
      );
      expect(output).toContain('href="https://github.com/ronniechong"');
    });

    it('passes through anchor links', () => {
      const output = renderMarkdownHtml('[Top](#top)');
      expect(output).toContain('href="#top"');
    });

    it('strips javascript: URLs and renders the label as plain text', () => {
      const output = renderMarkdownHtml('[click](javascript:alert(1))');
      expect(output).not.toContain('javascript:');
      expect(output).not.toContain('<a');
    });

    it('strips data: URLs', () => {
      const output = renderMarkdownHtml(
        '[x](data:text/html,<script>alert(1)</script>)',
      );
      expect(output).not.toContain('data:');
      expect(output).not.toContain('<a');
    });

    it('HTML-escapes special characters in href', () => {
      const output = renderMarkdownHtml(
        '[x](https://example.com/"onmouseover="alert(1))',
      );
      // The embedded double-quote must be escaped so it can't break out of
      // the href attribute and inject an event handler.
      expect(output).toContain('&quot;');
      expect(output).not.toContain('href="https://example.com/"onmouseover');
    });

    it('HTML-escapes special characters in the link title attribute', () => {
      const output = renderMarkdownHtml('[x](https://example.com "a\\"b")');
      expect(output).toContain('title="a&quot;b"');
    });

    it('HTML-escapes HTML in link labels', () => {
      const output = renderMarkdownHtml(
        '[<script>alert(1)</script>](https://example.com)',
      );
      expect(output).toContain('&lt;script&gt;');
      expect(output).not.toContain('<script>alert(1)</script>');
    });
  });
});
