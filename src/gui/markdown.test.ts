import { describe, expect, it } from 'vitest';
import { renderMarkdownHtml } from './markdown';

describe('renderMarkdownHtml (GUI renderer)', () => {
  it('renders real HTML', () => {
    const output = renderMarkdownHtml('# About');
    expect(output).toContain('<h1>About</h1>');
  });

  it('renders links that open in a new tab', () => {
    const output = renderMarkdownHtml('[LinkedIn](https://www.linkedin.com/in/ronniechong/)');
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
});
