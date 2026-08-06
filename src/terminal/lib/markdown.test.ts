import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './markdown';
import { bold, yellow, linkStyle, green } from './colors';

const ESC = '\x1b[';

describe('renderMarkdown (terminal renderer)', () => {
  it('renders headings bold', () => {
    expect(renderMarkdown('# Hello')).toBe(`${bold('Hello')}`);
    expect(renderMarkdown('## Nested')).toBe(`${bold('Nested')}`);
  });

  it('renders strong emphasis bold', () => {
    expect(renderMarkdown('**bold**')).toBe(bold('bold'));
  });

  it('renders inline code yellow', () => {
    expect(renderMarkdown('Run `npm test` now')).toContain(yellow('npm test'));
  });

  it('renders fenced code blocks yellow', () => {
    expect(renderMarkdown('```\nconst x = 1\n```')).toBe(
      `${yellow('const x = 1')}`,
    );
  });

  it('renders links as clickable OSC 8 hyperlinks', () => {
    const output = renderMarkdown('[docs](https://example.com)');
    expect(output).toContain(
      linkStyle('\x1b]8;;https://example.com\x07docs\x1b]8;;\x07'),
    );
  });

  it('renders lists as indented bullets', () => {
    const output = renderMarkdown('- one\n- two');
    expect(output).toContain('  - one\n  - two');
  });

  it('renders horizontal rules', () => {
    expect(renderMarkdown('---')).toBe('---');
  });

  it('collapses runs of blank lines', () => {
    expect(renderMarkdown('a\n\n\n\nb')).toBe('a\n\nb');
    expect(renderMarkdown('a\n\nb')).toBe('a\n\nb');
  });

  it('returns a plain string, not an HTML string', () => {
    const output = renderMarkdown('# X');
    expect(output).not.toContain('<h1>');
    expect(output.startsWith(ESC)).toBe(true);
  });

  it('preserves color helpers output as ANSI-wrapped text', () => {
    expect(green('ok')).toBe(`${ESC}32mok${ESC}0m`);
  });
});
